import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Input, Modal, message } from "antd";
import { getImageByIds } from "@/api/productApi";
import { getOrderById, updateOrderById } from "@/api/orderApi";
import { useDictionaryStore } from "@/stores/dictionaryStore";
import { formatTimestamp } from "@/utils/formatDate";
import { displayText, joinDisplayText } from "@/utils/displayText";
import type { MerchantCommodity } from "@/types/product";
import type { MerchantOrder, OrderLine } from "@/types/order";
import ProductThumb from "@/components/ProductThumb/ProductThumb";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./OrderDetailPage.module.scss";

const OrderDetailPage = () => {
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const orderState = useDictionaryStore((state) => state.orderState);
  const logisticsType = useDictionaryStore((state) => state.logisticsType);
  const shtimeType = useDictionaryStore((state) => state.shtimeType);
  const fetchOrderState = useDictionaryStore((state) => state.fetchOrderState);
  const fetchLogisticsType = useDictionaryStore((state) => state.fetchLogisticsType);
  const fetchShtimeType = useDictionaryStore((state) => state.fetchShtimeType);
  const [currentOrder, setCurrentOrder] = useState<MerchantOrder | null>(null);
  const [products, setProducts] = useState<Record<string, OrderLine>>({});
  const [commoditys, setCommoditys] = useState<Record<string, MerchantCommodity>>({});
  const [memo, setMemo] = useState("");
  const [taxTotal, setTaxTotal] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const loadOrder = async () => {
    const res = await getOrderById(id);
    if (res.data.success) {
      setCurrentOrder(res.data.results);
    } else {
      setCurrentOrder(null);
    }
  };

  useEffect(() => {
    void fetchOrderState();
    void fetchLogisticsType();
    void fetchShtimeType();
    void loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!currentOrder?.data) return;
    const data = JSON.parse(currentOrder.data) as Record<string, OrderLine>;
    setProducts(data);
    setMemo(currentOrder.memo ?? "");
    const pids: number[] = [];
    let tax = 0;
    Object.keys(data).forEach((key) => {
      pids.push(data[key].pid);
      tax += ((data[key].tax ?? 0) * data[key].count * data[key].price) / 100;
    });
    setTaxTotal(Math.ceil(tax));
    void getImageByIds(pids).then((val) => {
      if (val.data.success) {
        setCommoditys(val.data.results ?? {});
      }
    });
  }, [currentOrder]);

  const updateOrder = (status: number, msg: string) => {
    if (!currentOrder) return;
    Modal.confirm({
      content: `确定${msg}吗?`,
      okText: "确定",
      cancelText: "取消",
      onOk: async () => {
        if (submitting) return;
        setSubmitting(true);
        try {
          const res = await updateOrderById({
            id: currentOrder.id,
            status,
            point: currentOrder.point,
            uid: currentOrder.uid,
          });
          if (res.data.success) {
            await loadOrder();
          }
        } finally {
          setSubmitting(false);
        }
      },
    });
  };

  const submitMemo = async () => {
    if (!currentOrder || submitting) return;
    setSubmitting(true);
    try {
      const res = await updateOrderById({ id: currentOrder.id, memo });
      if (res.data.success) {
        message.success("发送成功");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hasAddressId = currentOrder?.addressid !== "";
  const addr = currentOrder?.merchantAddressModel;
  const payAmount =
    (currentOrder?.total ?? 0) +
    taxTotal +
    (currentOrder?.yf ?? 0) +
    (currentOrder?.svf ?? 0) +
    ((currentOrder?.lc ?? 0) + (currentOrder?.ld ?? 0)) -
    (currentOrder?.point ?? 0);

  return (
    <div className={styles.page}>
      <div className={styles.name}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>订单详情</p>
      </div>
      {!currentOrder ? (
        <div>未找到订单</div>
      ) : (
        <div className={styles.body}>
          <div className={styles.customerCard}>
            <div className={styles.orderTime}>
              <p>已下单 {formatTimestamp(currentOrder.authenmodify)}</p>
              <p>
                {hasAddressId
                  ? joinDisplayText(addr?.prefecture, addr?.city, addr?.town, addr?.address)
                  : joinDisplayText(currentOrder.city, currentOrder.address)}
              </p>
              <p>
                {hasAddressId ? displayText(addr?.receive) : displayText(currentOrder.name)}{" "}
                {hasAddressId ? displayText(addr?.phone) : displayText(currentOrder.phone)}
              </p>
            </div>
          </div>
          <div className={styles.infoBox}>
            <div className={styles.productList}>
              {Object.keys(products).map((key) => (
                <div className={styles.productCard} key={key}>
                  <div className={styles.productRow}>
                    <div>
                      <ProductThumb
                        size="sm"
                        src={commoditys[String(products[key]?.pid)]?.image}
                      />
                    </div>
                    <div>
                      <p>{products[key]?.title}</p>
                      <p>/{products[key]?.unit}</p>
                      {String(products[key]?.home).includes("3") ? (
                        <span className={styles.newTag}>活动</span>
                      ) : null}
                    </div>
                    <div>
                      <p>
                        <span>实付:</span>
                        <span>{products[key]?.total}円</span>
                      </p>
                      <p>
                        <span>单价:</span>
                        <span>{products[key]?.price}円</span>
                      </p>
                      <p>×{products[key]?.count}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className={styles.other}>
              <table className={styles.table}>
                <tbody>
                  <tr>
                    <td className={styles.label}>实付款</td>
                    <td className={styles.value}>
                      {payAmount}円
                      {/* 人民币金额暂不展示：(RMB:{Math.ceil(payAmount * (currentOrder.rate ?? 0))}元) */}
                    </td>
                  </tr>
                  <tr>
                    <td className={styles.label}>商品总额</td>
                    <td className={styles.value}>{currentOrder.total}円</td>
                  </tr>
                  <tr>
                    <td className={styles.label}>税费</td>
                    <td className={styles.value}>{taxTotal}円</td>
                  </tr>
                  {(currentOrder.yf ?? 0) > 0 ? (
                    <tr>
                      <td className={styles.label}>运费</td>
                      <td className={styles.value}>{currentOrder.yf}円</td>
                    </tr>
                  ) : null}
                  {(currentOrder.lc ?? 0) > 0 || (currentOrder.ld ?? 0) > 0 ? (
                    <tr>
                      <td className={styles.label}>保鲜费用</td>
                      <td className={styles.value}>
                        {(currentOrder.lc ?? 0) + (currentOrder.ld ?? 0)}円
                      </td>
                    </tr>
                  ) : null}
                  {(currentOrder.svf ?? 0) > 0 ? (
                    <tr>
                      <td className={styles.label}>货到付款附加费用</td>
                      <td className={styles.value}>-{currentOrder.svf}円</td>
                    </tr>
                  ) : null}
                  {(currentOrder.point ?? 0) > 0 ? (
                    <tr>
                      <td className={styles.label}>积分抵扣</td>
                      <td className={styles.value}>-{currentOrder.point}円</td>
                    </tr>
                  ) : null}
                  <tr>
                    <td className={styles.label}>订单编号：</td>
                    <td className={styles.value}>{currentOrder.id}</td>
                  </tr>
                  <tr>
                    <td className={styles.label}>订单时间</td>
                    <td className={styles.value}>{formatTimestamp(currentOrder.authenappend)}</td>
                  </tr>
                  <tr>
                    <td className={styles.label}>收获时间段</td>
                    <td className={styles.value}>{shtimeType[currentOrder.shtime ?? ""]}</td>
                  </tr>
                  <tr>
                    <td className={styles.label}>状态</td>
                    <td className={styles.value}>{orderState[currentOrder.status]}</td>
                  </tr>
                  {currentOrder.wuliu !== "" ? (
                    <tr>
                      <td className={styles.label}>物流</td>
                      <td className={styles.value}>{logisticsType[currentOrder.wuliu ?? ""]}</td>
                    </tr>
                  ) : null}
                  {currentOrder.pi !== "" ? (
                    <tr>
                      <td className={styles.label}>物流订单号：</td>
                      <td className={styles.value}>{currentOrder.pi}</td>
                    </tr>
                  ) : null}
                  <tr>
                    <td className={styles.label}>付款方式</td>
                    <td className={styles.value}>{currentOrder.payNm}</td>
                  </tr>
                  <tr>
                    <td className={styles.label}>备注</td>
                    <td className={styles.value}>
                      <div className={styles.memo}>
                        <Input value={memo} onChange={(e) => setMemo(e.target.value)} />
                        <Button type="primary" loading={submitting} onClick={() => void submitMemo()}>
                          发送
                        </Button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
              {currentOrder.status === 1 ? (
                <div className={styles.refund} onClick={() => updateOrder(7, "退款")}>
                  退款
                </div>
              ) : null}
              {currentOrder.status === 7 ? (
                <div className={styles.refund} onClick={() => updateOrder(1, "取消退款")}>
                  取消退款
                </div>
              ) : null}
              {currentOrder.status === 0 ? (
                <div className={styles.paymentcancel}>
                  <div className={styles.paymentc} onClick={() => updateOrder(3, "取消订单")}>
                    取消订单
                  </div>
                  <div className={styles.payment} onClick={() => navigate(`/payment/${currentOrder.id}`)}>
                    付款
                  </div>
                </div>
              ) : null}
              {currentOrder.status === 4 ? (
                <div className={styles.refund} onClick={() => updateOrder(3, "取消订单")}>
                  取消订单
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetailPage;
