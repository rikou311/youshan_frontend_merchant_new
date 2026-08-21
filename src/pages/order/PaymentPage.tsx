import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Input, Modal, Select } from "antd";
import { ExclamationCircleFilled } from "@ant-design/icons";
import { getAllFare } from "@/api/fareApi";
import { getOrderById, updateOrderById } from "@/api/orderApi";
import { getAllPayment } from "@/api/paymentApi";
import { useDictionaryStore } from "@/stores/dictionaryStore";
import { calcCodSvf, groupFares } from "@/utils/fare";
import { calcTaxTotal, parseOrderLines } from "@/utils/orderData";
import type { Fare } from "@/types/fare";
import type { MerchantOrder } from "@/types/order";
import type { PaymentMethod } from "@/types/payment";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./PaymentPage.module.scss";

const PaymentPage = () => {
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const orderState = useDictionaryStore((state) => state.orderState);
  const fetchOrderState = useDictionaryStore((state) => state.fetchOrderState);
  const [orderInfo, setOrderInfo] = useState<MerchantOrder | null>(null);
  const [payment, setPayment] = useState<Record<string, PaymentMethod>>({});
  const [pay, setPay] = useState<string>("");
  const [memo, setMemo] = useState("");
  const [taxTotal, setTaxTotal] = useState(0);
  const [fareCODOb, setFareCODOb] = useState<Record<string, Fare>>({});
  const [submitting, setSubmitting] = useState(false);

  const getOrder = useCallback(
    async (orderId: string) => {
      await fetchOrderState();
      const res = await getOrderById(orderId);
      if (res.data.success) {
        const val = res.data.results;
        setOrderInfo(val);
        setPay(String(val.pay ?? ""));
        setTaxTotal(calcTaxTotal(parseOrderLines(val.data)));
      } else {
        navigate("/");
      }
    },
    [fetchOrderState, navigate],
  );

  useEffect(() => {
    void getOrder(id);
    void getAllFare().then((res) => {
      if (res.data.success) {
        setFareCODOb(groupFares(res.data.results ?? []).fareCODOb);
      }
    });
  }, [id, getOrder]);

  useEffect(() => {
    if (orderInfo?.status !== 0) return;
    void getAllPayment().then((res) => {
      if (res.data.success) {
        const rs = (res.data.results ?? []).reduce<Record<string, PaymentMethod>>((acc, ele) => {
          acc[ele.value] = ele;
          return acc;
        }, {});
        setPayment(rs);
      }
    });
  }, [orderInfo]);

  const submit = async () => {
    if (!orderInfo || submitting) return;
    const current = payment[pay];
    if (!current) return;
    setSubmitting(true);
    try {
      const data: MerchantOrder = JSON.parse(JSON.stringify(orderInfo)) as MerchantOrder;
      data.status = Number(pay) === 3 ? 4 : 1;
      data.ordernumber = "";
      data.memo = memo;
      data.pay = pay;
      data.payNm = current.title;
      data.svf = Number(pay) === 3 ? calcCodSvf(pay, data.total, fareCODOb) : 0;
      const res = await updateOrderById(data);
      if (res.data.success) {
        Modal.success({
          content: "已提交，我们会尽快为您发货",
          onOk: () => navigate("/orderCard"),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirms = () => {
    Modal.confirm({
      title: "提醒",
      icon: <ExclamationCircleFilled />,
      content: "我已付款，请尽快发货",
      onOk: () => submit(),
    });
  };

  const currentPay = payment[pay];
  const payAmount =
    (orderInfo?.total ?? 0) +
    taxTotal +
    (orderInfo?.yf ?? 0) +
    (orderInfo?.ld ?? 0) +
    (orderInfo?.svf ?? 0) -
    (orderInfo?.point ?? 0);

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={backW} alt="" onClick={() => navigate("/orderCard")} />
        <p>{orderState[orderInfo?.status ?? ""]}</p>
      </div>
      {currentPay && orderInfo?.status === 0 ? (
        <div className={styles.body}>
          <div>
            {currentPay.image ? <img src={currentPay.image} alt="" /> : null}
            <div className={styles.selectWrap}>
              <div className={styles.selectLabel}>支付方式</div>
              <Select
                className={styles.select}
                value={currentPay.value}
                onChange={(value) => setPay(String(value))}
                options={Object.keys(payment).map((key) => ({
                  value: payment[key].value,
                  label: payment[key].title,
                }))}
              />
            </div>
          </div>
          <Input className={styles.input} placeholder="备注" value={memo} onChange={(e) => setMemo(e.target.value)} />
          <div className={styles.amount}>需付款：{payAmount}円</div>
          <Button className={styles.payBtn} type="primary" block loading={submitting} onClick={confirms}>
            支付成功
          </Button>
          <Button className={styles.laterBtn} block onClick={() => navigate("/orderCard")}>
            以后再付款
          </Button>
        </div>
      ) : null}
    </div>
  );
};

export default PaymentPage;
