import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Drawer, Radio, Space, message } from "antd";
import { EnvironmentOutlined, RightOutlined, WalletOutlined } from "@ant-design/icons";
import QtyStepper from "@/components/QtyStepper/QtyStepper";
import ProductThumb from "@/components/ProductThumb/ProductThumb";
import { queryAddressByUid } from "@/api/addressApi";
import { queryByGroupIds, type DictionaryItem } from "@/api/dictionaryApi";
import { getAllFare } from "@/api/fareApi";
import { getOrderWithImageById, updateOrderById } from "@/api/orderApi";
import { getAllPayment } from "@/api/paymentApi";
import { getImageByIds, getListByIds } from "@/api/productApi";
import { calcAddressFare, calcCodSvf, groupFares } from "@/utils/fare";
import { displayText, joinDisplayText } from "@/utils/displayText";
import { calcProductTotals, calcTaxTotal, parseOrderLines } from "@/utils/orderData";
import type { Fare } from "@/types/fare";
import type { MerchantAddress, MerchantOrder, OrderLine } from "@/types/order";
import type { PaymentMethod } from "@/types/payment";
import type { MerchantCommodity } from "@/types/product";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./EditOrderPage.module.scss";

type EditOrder = Omit<MerchantOrder, "data"> & { data: Record<string, OrderLine> };

const EditOrderPage = () => {
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const [order, setOrder] = useState<EditOrder | null>(null);
  const [commoditys, setCommoditys] = useState<Record<string, MerchantCommodity>>({});
  const [addressList, setAddressList] = useState<MerchantAddress[]>([]);
  const [payments, setPayments] = useState<PaymentMethod[]>([]);
  const [takeTimeType, setTakeTimeType] = useState<DictionaryItem[]>([]);
  const [fareCODOb, setFareCODOb] = useState<Record<string, Fare>>({});
  const [fareKFOb, setFareKFOb] = useState<Record<string, Fare>>({});
  const [fareLimitADDRESSOb, setFareLimitADDRESSOb] = useState<Record<string, Fare>>({});
  const [point, setPoint] = useState(0);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [addrOpen, setAddrOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await getOrderWithImageById(id);
      if (!res.data.success || !res.data.results || Number(res.data.results.status) !== 0) {
        setOrder(null);
        setLoaded(true);
        return;
      }
      const raw = res.data.results;
      const data = parseOrderLines(raw.data);
      setOrder({ ...raw, data });
      setPoint(raw.point ?? 0);
      const pids = Object.values(data).map((item) => item.pid);
      if (pids.length > 0) {
        const imgRes = await getImageByIds(pids);
        if (imgRes.data.success) {
          setCommoditys(imgRes.data.results ?? {});
        }
      }
      const [payRes, fareRes, addrRes, timeRes] = await Promise.all([
        getAllPayment(),
        getAllFare(),
        queryAddressByUid(),
        queryByGroupIds(["take_time_type_merchant"]),
      ]);
      if (payRes.data.success) setPayments(payRes.data.results ?? []);
      if (fareRes.data.success) {
        const grouped = groupFares(fareRes.data.results ?? []);
        setFareCODOb(grouped.fareCODOb);
        setFareKFOb(grouped.fareKFOb);
        setFareLimitADDRESSOb(grouped.fareLimitADDRESSOb);
      }
      if (addrRes.data.success) {
        setAddressList(addrRes.data.results.address ?? []);
      } else {
        setAddressList([]);
      }
      if (timeRes.status === 200) {
        setTakeTimeType(timeRes.data.take_time_type_merchant ?? []);
      }
      setLoaded(true);
    };
    void load();
  }, [id]);

  const { total, totalToYn, amount } = useMemo(
    () => calcProductTotals(order?.data ?? {}),
    [order?.data],
  );

  const taxTotal = useMemo(
    () => calcTaxTotal(order?.data ?? {}),
    [order?.data],
  );

  const { yf, kf } = useMemo(
    () =>
      calcAddressFare(order?.merchantAddressModel?.prefecture, totalToYn, fareLimitADDRESSOb, fareKFOb),
    [order?.merchantAddressModel?.prefecture, totalToYn, fareLimitADDRESSOb, fareKFOb],
  );

  const svf = useMemo(() => calcCodSvf(order?.pay, total, fareCODOb), [order?.pay, total, fareCODOb]);

  const payAmount = total + taxTotal + yf + svf + kf - point;

  const updateOrder = (next: EditOrder) => setOrder(next);

  const removeItem = (pid: number) => {
    if (!order) return;
    const next = JSON.parse(JSON.stringify(order)) as EditOrder;
    delete next.data[`PID${pid}`];
    updateOrder(next);
  };

  const setCount = (item: OrderLine, count: number) => {
    if (!order) return;
    const next = JSON.parse(JSON.stringify(order)) as EditOrder;
    const line = next.data[`PID${item.pid}`];
    if (!line) return;
    if (line.total >= count && count >= 0) {
      line.count = count;
    }
    updateOrder(next);
  };

  const paymentSelect = (ele: PaymentMethod) => {
    if (!order) return;
    const next = JSON.parse(JSON.stringify(order)) as EditOrder;
    next.pay = ele.value;
    next.payNm = ele.title;
    updateOrder(next);
    setPaymentOpen(false);
  };

  const addrSelect = (ele: MerchantAddress) => {
    if (!order) return;
    const next = JSON.parse(JSON.stringify(order)) as EditOrder;
    next.merchantAddressModel = {
      wechat: ele.socialaccount ?? "",
      socialtype: ele.socialtype ?? "",
      postcode: ele.postcode ?? "",
      prefecture: ele.prefecture ?? "",
      address: ele.address ?? "",
      phone: ele.phone ?? "",
      receive: ele.receive ?? "",
      city: ele.city ?? "",
    };
    next.addressid = ele.id ?? "";
    next.wechat = ele.socialaccount ?? "";
    next.zip = ele.postcode ?? "";
    next.city = ele.city ?? "";
    next.address = ele.address ?? "";
    next.name = ele.receive ?? "";
    next.phone = ele.phone ?? "";
    updateOrder(next);
    setAddrOpen(false);
  };

  const onChangeTT = (value: string) => {
    if (!order) return;
    const next = JSON.parse(JSON.stringify(order)) as EditOrder;
    next.shtime = value;
    updateOrder(next);
  };

  const save = async () => {
    if (!order || submitting) return;
    const cdata = order.data;
    if (Object.keys(cdata).length === 0) {
      message.error("请选择购买商品");
      return;
    }
    const payload = JSON.parse(JSON.stringify(order)) as EditOrder;
    payload.total = total;
    payload.svf = svf;
    payload.yf = yf;
    payload.ld = kf;
    payload.rate = 0;
    const pidlist: number[] = [];
    Object.keys(cdata).forEach((key) => {
      if (cdata[key].count > 0) {
        pidlist.push(cdata[key].pid);
      } else {
        delete payload.data[key];
      }
    });
    if (Object.keys(payload.data).length === 0) {
      message.error("请选择购买商品");
      return;
    }
    if (pidlist.length === 0) return;
    setSubmitting(true);
    try {
      const listRes = await getListByIds(pidlist);
      if (!listRes.data.success) return;
      const res: Record<string, OrderLine> = {};
      listRes.data.results.forEach((element) => {
        const count = cdata[`PID${element.id}`].count;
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
      const body = { ...payload, data: JSON.stringify(res) };
      const saveRes = await updateOrderById(body);
      if (saveRes.data.success) {
        message.success("已下单，请付款");
        navigate(`/payment/${saveRes.data.results.id}`);
      } else {
        message.error(String(saveRes.data.results ?? "保存失败"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hasAddressId = order?.addressid !== "";
  const addr = order?.merchantAddressModel;
  const noData = loaded && (!order || Number(order.status) !== 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>修改订单</p>
      </div>
      { !loaded ? (
        <div className={styles.nodata}>加载中...</div>
      ) : noData ? (
        <div className={styles.nodata}>未找到订单</div>
      ) : (
        <>
          <div className={styles.body}>
            <div className={styles.addressBox} onClick={() => setAddrOpen(true)}>
              <div className={styles.addressLeft}>
                <EnvironmentOutlined />
                <div>
                  <p>
                    {hasAddressId
                      ? joinDisplayText(addr?.prefecture, addr?.city, addr?.address)
                      : joinDisplayText(order?.city, order?.address)}
                  </p>
                  <p>
                    {hasAddressId ? displayText(addr?.receive) : displayText(order?.name)}{" "}
                    {hasAddressId ? displayText(addr?.phone) : displayText(order?.phone)}
                  </p>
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
                <p>{order?.payNm}</p>
                <RightOutlined />
              </div>
            </div>
            <div className={styles.productList}>
              {Object.keys(order?.data ?? {}).map((key) => {
                const item = order!.data[key];
                return (
                  <div className={styles.cartItem} key={key}>
                    <div className={styles.shopImg}>
                      <ProductThumb src={commoditys[String(item.pid)]?.image} />
                    </div>
                    <div className={styles.shopDes}>
                      <div className={styles.shopNameRemove}>
                        <p className={styles.title}>{item.title}</p>
                        <div className={styles.removeBtn} onClick={() => removeItem(item.pid)}>
                          <p>移除</p>
                        </div>
                      </div>
                      <p />
                      <p>
                        ￥{item.price}
                        {String(item.home).includes("3") ? <span className={styles.newTag}>活动</span> : null}
                      </p>
                      <div className={styles.shopCount}>
                        <QtyStepper value={item.count} max={item.total} onChange={(count) => setCount(item, count)} />
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className={styles.socialType}>
                <label>送货时间：</label>
                <Radio.Group value={order?.shtime} onChange={(e) => onChangeTT(String(e.target.value))}>
                  {takeTimeType.map((ele) => (
                    <Radio key={ele.value} value={ele.value}>
                      {ele.display}
                    </Radio>
                  ))}
                </Radio.Group>
              </div>
              <div className={styles.priceList}>
                <div className={styles.priceTitle}>价格明细</div>
                <div className={styles.priceBody}>
                  <div className={styles.priceRow}>
                    <span>商品总价</span>
                    <span>{total}</span>
                  </div>
                  <div className={styles.priceRow}>
                    <span>税费</span>
                    <span>{taxTotal}</span>
                  </div>
                  {svf > 0 ? (
                    <div className={styles.priceRow}>
                      <span>货到付款附加手续费</span>
                      <span>{svf}</span>
                    </div>
                  ) : null}
                  {yf > 0 ? (
                    <div className={styles.priceRow}>
                      <span>运费</span>
                      <span>{yf}</span>
                    </div>
                  ) : null}
                  {kf > 0 ? (
                    <div className={styles.priceRow}>
                      <span>保鲜费用</span>
                      <span>{kf}</span>
                    </div>
                  ) : null}
                  {point > 0 ? (
                    <div className={styles.priceRow}>
                      <span>积分抵扣</span>
                      <span>-{point}</span>
                    </div>
                  ) : null}
                  <div className={styles.priceTotal}>
                    <p>合计</p>
                    <span>{payAmount}円</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.totalBox}>
            <div className={styles.totalItem}>
              <span>共</span>
              <span> {amount}</span>
              <span>件</span>
            </div>
            <div className={styles.totalRight}>
              <div className={styles.totalPrice}>
                <span>{payAmount}円</span>
              </div>
              <button type="button" className={styles.totalBtn} disabled={submitting} onClick={() => void save()}>
                修改
              </button>
            </div>
          </div>
          <Drawer title="支付方式" placement="bottom" onClose={() => setPaymentOpen(false)} open={paymentOpen}>
            {payments.map((ele) => (
              <div className={styles.drawerItem} key={ele.id} onClick={() => paymentSelect(ele)}>
                {ele.title}
              </div>
            ))}
          </Drawer>
          <Drawer
            title="修改收获地址"
            placement="bottom"
            onClose={() => setAddrOpen(false)}
            open={addrOpen}
            extra={
              <Space>
                <Button onClick={() => navigate("/addressAll")}>修改地址</Button>
              </Space>
            }
          >
            {addressList.length > 0 ? (
              addressList.map((ele) => (
                <div className={styles.addrItem} key={String(ele.id)} onClick={() => addrSelect(ele)}>
                  <div>
                    {joinDisplayText(ele.postcode, ele.prefecture, ele.address)}
                  </div>
                  <div className={styles.addrName}>
                    {joinDisplayText(ele.receive, ele.phone)}
                  </div>
                </div>
              ))
            ) : (
              <Button onClick={() => navigate("/addressAll")}>创建收获地址</Button>
            )}
          </Drawer>
        </>
      )}
    </div>
  );
};

export default EditOrderPage;
