import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button, Input } from "antd";
import AppFooter from "@/components/AppFooter/AppFooter";
import { getRefunderById, updateRefunder } from "@/api/refunderApi";
import { useDictionaryStore } from "@/stores/dictionaryStore";
import type { MerchantRefunder, RefunderLine } from "@/types/refunder";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./RefunderDetailPage.module.scss";

const RefunderDetailPage = () => {
  const { id = "" } = useParams();
  const refunderState = useDictionaryStore((state) => state.refunderState);
  const fetchRefunderState = useDictionaryStore((state) => state.fetchRefunderState);
  const [currentRefunder, setCurrentRefunder] = useState<MerchantRefunder | null>(null);
  const [refunderOb, setRefunderOb] = useState<Record<string, RefunderLine>>({});
  const [memo, setMemo] = useState("");
  const [count, setCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await getRefunderById(id);
    if (res.data.success) {
      setCurrentRefunder(res.data.results);
    }
  };

  useEffect(() => {
    void fetchRefunderState();
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!currentRefunder?.data) return;
    setMemo(currentRefunder.memo ?? "");
    const data = JSON.parse(currentRefunder.data) as Record<string, RefunderLine>;
    setRefunderOb(data);
    let c = 0;
    Object.keys(data).forEach((key) => {
      c += data[key].count;
    });
    setCount(c);
  }, [currentRefunder]);

  const submit = async () => {
    if (!currentRefunder || submitting) return;
    setSubmitting(true);
    try {
      await updateRefunder({ memo, rid: currentRefunder.rid });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>退货订单 (状态：{refunderState[String(currentRefunder?.state ?? "")]})</p>
      </div>
      <div className={styles.body}>
        {Object.keys(refunderOb).map((key) => (
          <div className={styles.productBox} key={key}>
            <div className={styles.productDes}>
              <p>{refunderOb[key].title}</p>
            </div>
            <div className={styles.productPrice}>
              ￥{refunderOb[key].price} X {refunderOb[key].count}
            </div>
          </div>
        ))}
        <div className={styles.memo}>
          <div>备注</div>
          <div className={styles.memoRow}>
            <Input value={memo} onChange={(e) => setMemo(e.target.value)} />
            <Button type="primary" loading={submitting} onClick={() => void submit()}>
              发送
            </Button>
          </div>
        </div>
      </div>
      <div className={styles.totalBox}>
        <div className={styles.totalItem}>
          <span>共</span>
          <span> {count}</span>
          <span>件</span>
        </div>
        <div className={styles.totalRight}>
          <div className={styles.totalPrice}>
            <span>{currentRefunder?.total}円</span>
          </div>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default RefunderDetailPage;
