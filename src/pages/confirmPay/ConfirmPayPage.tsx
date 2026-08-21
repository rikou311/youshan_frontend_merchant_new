import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Checkbox, Drawer, Modal, Radio, message } from "antd";
import { EnvironmentOutlined, ExclamationCircleFilled, RightOutlined, WalletOutlined } from "@ant-design/icons";
import CartItem from "@/components/CartItem/CartItem";
import { queryAddressByUid } from "@/api/addressApi";
import { queryByGroupIds, type DictionaryItem } from "@/api/dictionaryApi";
import { getAllFare } from "@/api/fareApi";
import { createOrder } from "@/api/orderApi";
import { getAllPayment } from "@/api/paymentApi";
import { getListByIds } from "@/api/productApi";
import { getPoint, getUserInfo } from "@/api/profileApi";
import { useCartStore } from "@/stores/cartStore";
import { useUserStore } from "@/stores/userStore";
import { calcAddressFare, calcCodSvf, groupFares } from "@/utils/fare";
import { displayText, joinDisplayText } from "@/utils/displayText";
import type { Fare } from "@/types/fare";
import type { MerchantAddress, OrderLine } from "@/types/order";
import type { PaymentMethod } from "@/types/payment";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./ConfirmPayPage.module.scss";

const ConfirmPayPage = () => {
  const navigate = useNavigate();
  const cart = useCartStore((state) => state.cart);
  const cartProducts = useCartStore((state) => state.cartProducts);
  const cartAmount = useCartStore((state) => state.cartAmount);
  const total = useCartStore((state) => state.total);
  const totalToYn = useCartStore((state) => state.totalToYn);
  const clearCart = useCartStore((state) => state.clearCart);
  const fetchUserInfo = useUserStore((state) => state.fetchUserInfo);

  const [addrSelect, setAddrSelect] = useState<MerchantAddress>({});
  const [payments, setPayments] = useState<PaymentMethod[]>([]);
  const [paymentSelect, setPaymentSelect] = useState<PaymentMethod | null>(null);
  const [takeTime, setTakeTime] = useState("0");
  const [takeTimeType, setTakeTimeType] = useState<DictionaryItem[]>([]);
  const [fareCODOb, setFareCODOb] = useState<Record<string, Fare>>({});
  const [fareKFOb, setFareKFOb] = useState<Record<string, Fare>>({});
  const [fareLimitADDRESSOb, setFareLimitADDRESSOb] = useState<Record<string, Fare>>({});
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [tax, setTax] = useState(0);
  const [loading, setLoading] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [availablePoints, setAvailablePoints] = useState(0);

  useEffect(() => {
    const load = async () => {
      const [fareRes, addrRes, payRes, timeRes] = await Promise.all([
        getAllFare(),
        queryAddressByUid(),
        getAllPayment(),
        queryByGroupIds(["take_time_type_merchant"]),
      ]);
      if (fareRes.data.success) {
        const grouped = groupFares(fareRes.data.results ?? []);
        setFareCODOb(grouped.fareCODOb);
        setFareKFOb(grouped.fareKFOb);
        setFareLimitADDRESSOb(grouped.fareLimitADDRESSOb);
      }
      if (addrRes.data.success) {
        const list = addrRes.data.results.address ?? [];
        const defaultId = addrRes.data.results.user?.address;
        const selected = list.find((item) => String(item.id) === String(defaultId));
        setAddrSelect(selected ?? {});
      } else {
        setAddrSelect({});
      }
      if (payRes.data.success) setPayments(payRes.data.results ?? []);
      if (timeRes.status === 200) {
        setTakeTimeType(timeRes.data.take_time_type_merchant ?? []);
      }
    };
    void load();
    getPoint()
      .then((res) => {
        if (res.data.success) {
          setAvailablePoints(res.data.results || 0);
        }
      })
      .catch(() => {
        setAvailablePoints(1000);
      });
  }, []);

  useEffect(() => {
    let nextTax = 0;
    cartProducts.forEach((product) => {
      const line = cart[`PID${product.id}`];
      if (line) {
        nextTax += (line.price * line.count * (product.tax ?? 0)) / 100;
      }
    });
    setTax(Math.ceil(nextTax));
  }, [cartProducts, cart]);

  const pointsDiscount = useMemo(() => {
    if (usePoints && availablePoints > 0) {
      return Math.floor(Math.min(availablePoints, total));
    }
    return 0;
  }, [usePoints, availablePoints, total]);

  const { yf, kf } = useMemo(
    () => calcAddressFare(addrSelect.prefecture, totalToYn, fareLimitADDRESSOb, fareKFOb),
    [addrSelect.prefecture, totalToYn, fareLimitADDRESSOb, fareKFOb],
  );

  const svf = useMemo(
    () =>
      paymentSelect?.title === "货到付款" ? calcCodSvf("3", totalToYn, fareCODOb) : 0,
    [paymentSelect?.title, totalToYn, fareCODOb],
  );

  const payAmount = Math.floor(total + tax + yf + kf + svf - pointsDiscount);

  const save = () => {
    setLoading(true);
    Modal.confirm({
      title: "你确定要下单吗？",
      icon: <ExclamationCircleFilled />,
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onCancel: () => setLoading(false),
      onOk: async () => {
        if (!paymentSelect) {
          setLoading(false);
          message.error("请选择支付方式");
          return;
        }
        if (Object.keys(cart).length === 0) {
          setLoading(false);
          message.error("请选择购买商品");
          return;
        }
        if (Object.keys(addrSelect).length === 0) {
          setLoading(false);
          message.error("请选择收货地址");
          return;
        }
        const pidlist = Object.keys(cart).map((key) => cart[key].pid);
        if (pidlist.length === 0) {
          setLoading(false);
          return;
        }
        try {
          const listRes = await getListByIds(pidlist);
          if (!listRes.data.success) return;
          const res: Record<string, OrderLine> = {};
          listRes.data.results.forEach((element) => {
            const count = cart[`PID${element.id}`].count;
            res[`PID${element.id}`] = {
              pid: element.id,
              title: element.title,
              count,
              unit: element.unit,
              price: element.price,
              total: element.price * count,
              pident: "",
              tax: element.tax,
              taxtype: element.taxtype,
              home: element.home,
            };
          });
          const order = {
            paid: 0,
            payid: 0,
            status: 0,
            uid: 0,
            pay: paymentSelect.value,
            uname: "",
            umail: "",
            mobile: "",
            name: addrSelect.receive,
            phone: addrSelect.phone,
            city: addrSelect.city,
            zip: addrSelect.postcode,
            address: joinDisplayText(
              addrSelect.prefecture,
              addrSelect.city,
              addrSelect.town,
              addrSelect.address,
            ),
            addressid: addrSelect.id,
            fapiao: "",
            taitou: "",
            pi: "",
            view: "",
            view2: "",
            total,
            svf,
            memo: "",
            data: JSON.stringify(res),
            wechat: addrSelect.socialaccount,
            socialtype: addrSelect.socialtype,
            wuliu: "",
            totald: 0,
            yf,
            ld: kf,
            lc: 0,
            shtime: takeTime,
            rate: 0,
            point: pointsDiscount,
          };
          const saveRes = await createOrder(order);
          if (saveRes.data.success) {
            clearCart();
            message.success("已下单，请付款");
            try {
              await getUserInfo();
              await fetchUserInfo();
            } catch {
              /* keep going to payment */
            }
            navigate(`/payment/${saveRes.data.results.id}`);
          } else {
            message.error(String(saveRes.data.results ?? "下单失败"));
          }
        } finally {
          setLoading(false);
        }
      },
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>确认订单</p>
      </div>
      <div className={styles.body}>
        <div className={styles.addressBox} onClick={() => navigate("/addressAll")}>
          <div className={styles.addressLeft}>
            <EnvironmentOutlined />
            <div>
              <p>
                {joinDisplayText(
                  addrSelect.postcode,
                  addrSelect.prefecture,
                  addrSelect.city,
                  addrSelect.town,
                  addrSelect.address,
                )}
              </p>
              <span>{displayText(addrSelect.receive)}</span>
              <span>{displayText(addrSelect.phone)}</span>
            </div>
          </div>
          <RightOutlined />
        </div>
        <div className={styles.paymentBox} onClick={() => setPaymentOpen(true)}>
          <div className={styles.paymentLeft}>
            <WalletOutlined />
            <p>支付方式</p>
          </div>
          <div className={styles.paymentRight}>
            <p>{paymentSelect?.title ? paymentSelect.title : "请选择支付方式"}</p>
            <RightOutlined />
          </div>
        </div>
        <div className={styles.productList}>
          {cartProducts.map((cp) => (
            <CartItem key={cp.id} itemData={cp} />
          ))}
          <div className={styles.socialType}>
            <label>送货时间：</label>
            <Radio.Group value={takeTime} onChange={(e) => setTakeTime(String(e.target.value))}>
              {takeTimeType.map((ele) => (
                <Radio key={ele.value} value={ele.value}>
                  {ele.display}
                </Radio>
              ))}
            </Radio.Group>
          </div>
          <div className={styles.pointsSection}>
            <div className={styles.pointsInfo}>
              <span>可用积分：</span>
              <span className={styles.pointsValue}>{Math.floor(availablePoints)} 积分</span>
              {availablePoints > 0 ? (
                <span className={styles.pointsTip}>（约可抵扣 {Math.floor(availablePoints)}円）</span>
              ) : null}
            </div>
            <Checkbox
              checked={usePoints}
              disabled={availablePoints === 0}
              onChange={(e) => setUsePoints(e.target.checked)}
            >
              使用积分抵扣
            </Checkbox>
          </div>
          <div className={styles.priceList}>
            <div className={styles.priceTitle}>价格明细</div>
            <div className={styles.priceRow}>
              <span>商品总价</span>
              <span>{Math.floor(total)}</span>
            </div>
            <div className={styles.priceRow}>
              <span>税费</span>
              <span>{Math.floor(tax)}</span>
            </div>
            {paymentSelect?.title === "货到付款" ? (
              <div className={styles.priceRow}>
                <span>货到付款附加手续费</span>
                <span>{Math.floor(svf)}</span>
              </div>
            ) : null}
            {yf > 0 ? (
              <div className={styles.priceRow}>
                <span>运费</span>
                <span>{Math.floor(yf)}</span>
              </div>
            ) : null}
            {kf > 0 ? (
              <div className={styles.priceRow}>
                <span>保鲜费用</span>
                <span>{Math.floor(kf)}</span>
              </div>
            ) : null}
            {usePoints && pointsDiscount > 0 ? (
              <div className={styles.priceRow}>
                <span>积分抵扣</span>
                <span className={styles.discount}>-{Math.floor(pointsDiscount)}</span>
              </div>
            ) : null}
            <div className={styles.priceTotal}>
              <p>合计</p>
              <span>{payAmount}円</span>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.totalBox}>
        <div className={styles.totalItem}>
          <span>共</span>
          <span> {cartAmount}</span>
          <span>件</span>
        </div>
        <div className={styles.totalRight}>
          <div className={styles.totalPrice}>
            <span>{payAmount}円</span>
          </div>
          {loading ? (
            <button type="button" className={styles.totalBtnLock}>
              Loading...
            </button>
          ) : (
            <button type="button" className={styles.totalBtn} onClick={save}>
              去支付
            </button>
          )}
        </div>
      </div>
      <Drawer title="支付方式" placement="bottom" onClose={() => setPaymentOpen(false)} open={paymentOpen}>
        {payments.map((ele) => (
          <div
            className={styles.drawerItem}
            key={ele.id}
            onClick={() => {
              setPaymentSelect(ele);
              setPaymentOpen(false);
            }}
          >
            {ele.title}
          </div>
        ))}
      </Drawer>
    </div>
  );
};

export default ConfirmPayPage;
