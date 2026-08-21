import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DatePicker, Radio, Space, Spin } from "antd";
import type { Dayjs } from "dayjs";
import AppFooter from "@/components/AppFooter/AppFooter";
import { getOrder } from "@/api/orderApi";
import { useDictionaryStore } from "@/stores/dictionaryStore";
import { dayEndMs, dayStartMs, formatTimestamp } from "@/utils/formatDate";
import { calcPayAmount } from "@/utils/orderData";
import type { MerchantOrder } from "@/types/order";
import backW from "@/assets/imgs/details/back-w.svg";
import list1 from "@/assets/imgs/home/orderlist.png";
import styles from "./OrderCardPage.module.scss";

const { RangePicker } = DatePicker;
const ROWS = 5;
const CAN_REFUND = [2, 5, 7, 10, 12];

const OrderCardPage = () => {
  const navigate = useNavigate();
  const orderState = useDictionaryStore((state) => state.orderState);
  const fetchOrderState = useDictionaryStore((state) => state.fetchOrderState);
  const [orders, setOrders] = useState<MerchantOrder[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("-1");
  const [createDate, setCreateDate] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [openKey, setOpenKey] = useState<"status" | "date" | null>(null);
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const fetchingRef = useRef(false);

  const search = async (reset: boolean) => {
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    const nextPage = reset ? 1 : page + 1;
    setLoading(true);
    try {
      const para = {
        page: nextPage,
        rows: ROWS,
        condition: {
          status,
          searchFDate:
            createDate?.[0] && createDate?.[1]
              ? dayStartMs(createDate[0].toDate())
              : ("" as const),
          searchSDate:
            createDate?.[0] && createDate?.[1]
              ? dayEndMs(createDate[1].toDate())
              : ("" as const),
        },
      };
      const res = await getOrder(para);
      if (res.data.success) {
        const list = res.data.results ?? [];
        setOrders((prev) => (nextPage === 1 ? list : prev.concat(list)));
        setPage(nextPage);
        let nextHasMore = true;
        if (list.length === 0 || list.length % ROWS > 0) {
          if (nextPage > 1) nextHasMore = false;
        }
        if (list.length < ROWS) nextHasMore = false;
        setHasMore(nextHasMore);
      }
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  };

  useEffect(() => {
    void fetchOrderState();
  }, [fetchOrderState]);

  useEffect(() => {
    void search(true);
    // status change triggers reload, matching old page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || loading || !hasMore) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      void search(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.name}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>订单管理</p>
      </div>
      <div className={styles.filters}>
        <div className={styles.filterNav}>
          <button
            type="button"
            className={openKey === "status" ? styles.active : ""}
            onClick={() => setOpenKey(openKey === "status" ? null : "status")}
          >
            状态
          </button>
          <button
            type="button"
            className={openKey === "date" ? styles.active : ""}
            onClick={() => setOpenKey(openKey === "date" ? null : "date")}
          >
            订单创建时间
          </button>
        </div>
        {openKey === "status" ? (
          <div className={styles.panel}>
            <Radio.Group
              value={status}
              onChange={(e) => {
                setStatus(String(e.target.value));
                setOpenKey(null);
              }}
            >
              <Space direction="vertical">
                <Radio value="-1">全部</Radio>
                {Object.keys(orderState).map((key) => (
                  <Radio value={key} key={key}>
                    {orderState[key]}
                  </Radio>
                ))}
              </Space>
            </Radio.Group>
          </div>
        ) : null}
        {openKey === "date" ? (
          <div className={styles.panel}>
            <RangePicker
              value={createDate}
              onChange={(val) => setCreateDate(val)}
              getPopupContainer={(node) => node.parentElement ?? document.body}
            />
            <Button
              type="primary"
              className={styles.confirmBtn}
              onClick={() => {
                void search(true);
                setOpenKey(null);
              }}
            >
              确定
            </Button>
          </div>
        ) : null}
      </div>
      <div className={styles.list} ref={listRef} onScroll={handleScroll}>
        {orders.map((order) => (
          <div key={order.id} className={styles.card}>
            <div className={styles.number}>
              <p>订单编号: {order.id}</p>
              <p className={styles.state}>{orderState[order.status]}</p>
            </div>
            <div
              className={styles.content}
              onClick={() => navigate(`/orderDetail/${order.id}`)}
            >
              <div className={styles.img}>
                <img src={list1} alt="" />
              </div>
              <div className={styles.text}>
                <p>订单创建时间：{formatTimestamp(order.authenmodify)}</p>
                <p>实付金额：{calcPayAmount(order)}円</p>
              </div>
            </div>
            {CAN_REFUND.includes(Number(order.status)) ? (
              <div
                className={styles.action}
                onClick={() => navigate(`/refunderApply/${order.id}`)}
              >
                退货
              </div>
            ) : null}
            {Number(order.status) === 0 ? (
              <div
                className={styles.action}
                onClick={() => navigate(`/editOrder/${order.id}`)}
              >
                修改订单
              </div>
            ) : null}
          </div>
        ))}
        {loading ? (
          <div className={styles.loading}>
            <Spin />
          </div>
        ) : null}
        {!loading && orders.length === 0 ? <div className={styles.loading}>暂无订单</div> : null}
      </div>
      <AppFooter />
    </div>
  );
};

export default OrderCardPage;
