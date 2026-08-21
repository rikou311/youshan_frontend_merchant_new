import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, DatePicker, Modal, Radio, Space, Spin } from "antd";
import type { Dayjs } from "dayjs";
import AppFooter from "@/components/AppFooter/AppFooter";
import { cancelRefunder, getRefunder } from "@/api/refunderApi";
import { useDictionaryStore } from "@/stores/dictionaryStore";
import { dayEndMs, dayStartMs, formatTimestamp } from "@/utils/formatDate";
import { displayText } from "@/utils/displayText";
import type { MerchantRefunder } from "@/types/refunder";
import backW from "@/assets/imgs/details/back-w.svg";
import list1 from "@/assets/imgs/home/orderlist.png";
import styles from "./RefunderListPage.module.scss";

const { RangePicker } = DatePicker;
const ROWS = 5;

const formatRefundTime = (value?: string | number) => {
  const formatted = formatTimestamp(value);
  if (formatted) return formatted;
  if (value === undefined || value === null) return "";
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return formatTimestamp(parsed);
  return displayText(value);
};

const RefunderListPage = () => {
  const navigate = useNavigate();
  const refunderState = useDictionaryStore((state) => state.refunderState);
  const fetchRefunderState = useDictionaryStore((state) => state.fetchRefunderState);
  const [refunders, setRefunders] = useState<MerchantRefunder[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [state, setState] = useState("-1");
  const [createDate, setCreateDate] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [openKey, setOpenKey] = useState<"status" | "date" | null>(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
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
          state,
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
      const res = await getRefunder(para);
      if (res.data.success) {
        const list = res.data.results ?? [];
        setRefunders((prev) => (nextPage === 1 ? list : prev.concat(list)));
        setPage(nextPage);
        let nextHasMore = true;
        if (list.length === 0 || list.length % ROWS > 0 || list.length < ROWS) {
          nextHasMore = false;
        }
        setHasMore(nextHasMore);
      }
    } finally {
      setLoading(false);
      fetchingRef.current = false;
    }
  };

  useEffect(() => {
    void fetchRefunderState();
  }, [fetchRefunderState]);

  useEffect(() => {
    void search(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || loading || !hasMore) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      void search(false);
    }
  };

  const handleCancel = (rid: number) => {
    Modal.confirm({
      content: "确定要取消吗?",
      okText: "确定",
      cancelText: "取消",
      onOk: async () => {
        if (cancelling) return;
        setCancelling(true);
        try {
          fetchingRef.current = false;
          const res = await cancelRefunder(rid);
          if (res.data.success) {
            fetchingRef.current = false;
            await search(true);
          }
        } finally {
          setCancelling(false);
        }
      },
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.name}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>退货管理</p>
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
              value={state}
              onChange={(e) => {
                setState(String(e.target.value));
                setOpenKey(null);
              }}
            >
              <Space direction="vertical">
                <Radio value="-1">全部</Radio>
                {Object.keys(refunderState).map((key) => (
                  <Radio value={key} key={key}>
                    {refunderState[key]}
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
        {refunders.map((refunder) => (
          <div key={refunder.rid} className={styles.card}>
            <div className={styles.number}>
              <p>
                编号: {refunder.rid} (订单编号：{refunder.oid})
              </p>
              <p className={styles.state}>{refunderState[String(refunder.state ?? "")]}</p>
            </div>
            <div className={styles.content}>
              <div className={styles.img}>
                <img src={list1} alt="" />
              </div>
              <div className={styles.text}>
                <p>订单更新时间：{formatRefundTime(refunder.updatetime)}</p>
                <p>总金额：{refunder.total}円</p>
              </div>
            </div>
            {Number(refunder.state) === 0 ? (
              <div className={styles.cancel} onClick={() => handleCancel(refunder.rid)}>
                取消
              </div>
            ) : null}
            <div className={styles.detail} onClick={() => navigate(`/refunderDetail/${refunder.rid}`)}>
              查看详情
            </div>
          </div>
        ))}
        {loading ? (
          <div className={styles.loading}>
            <Spin />
          </div>
        ) : null}
        {!loading && refunders.length === 0 ? <div className={styles.loading}>暂无退货单</div> : null}
      </div>
      <AppFooter />
    </div>
  );
};

export default RefunderListPage;
