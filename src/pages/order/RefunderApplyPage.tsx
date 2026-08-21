import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { message } from "antd";
import AppFooter from "@/components/AppFooter/AppFooter";
import QtyStepper from "@/components/QtyStepper/QtyStepper";
import { getImageByIds } from "@/api/productApi";
import { getOrderById } from "@/api/orderApi";
import { createRefunder } from "@/api/refunderApi";
import { parseOrderLines } from "@/utils/orderData";
import type { MerchantCommodity } from "@/types/product";
import type { OrderLine } from "@/types/order";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./RefunderApplyPage.module.scss";

const RefunderApplyPage = () => {
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const [products, setProducts] = useState<Record<string, OrderLine>>({});
  const [commoditys, setCommoditys] = useState<Record<string, MerchantCommodity>>({});
  const [applyList, setApplyList] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      const res = await getOrderById(id);
      if (!res.data.success || !res.data.results?.data) return;
      const data = parseOrderLines(res.data.results.data);
      setProducts(data);
      const pids = Object.values(data).map((item) => item.pid);
      if (pids.length === 0) return;
      const imgRes = await getImageByIds(pids);
      if (imgRes.data.success) {
        setCommoditys(imgRes.data.results ?? {});
      }
    };
    void load();
  }, [id]);

  const { amount, total } = useMemo(() => {
    let count = 0;
    let price = 0;
    Object.keys(applyList).forEach((key) => {
      const line = products[`PID${key}`];
      if (!line) return;
      count += applyList[key];
      price += applyList[key] * line.price;
    });
    return { amount: count, total: price };
  }, [applyList, products]);

  const setQty = (pid: number, count: number) => {
    setApplyList((prev) => ({ ...prev, [pid]: count }));
  };

  const refunder = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await createRefunder(id, applyList);
      if (res.data.success) {
        navigate(`/refunderDetail/${res.data.results.rid}`);
      } else {
        message.error(String(res.data.results ?? "退货失败"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>申请退货</p>
      </div>
      <div className={styles.list}>
        {Object.keys(products).map((key) => {
          const item = products[key];
          const maxC = item.count - (item.refund ?? 0);
          return (
            <div className={styles.cartItem} key={key}>
              <div className={styles.shopImg}>
                <img src={commoditys[String(item.pid)]?.image} alt="" />
              </div>
              <div className={styles.shopDes}>
                <div className={styles.shopNameRemove}>
                  <p className={styles.title}>{item.title}</p>
                </div>
                <p />
                <p>￥{item.price}</p>
                <div className={styles.shopCount}>
                  {maxC > 0 ? (
                    <QtyStepper
                      value={applyList[item.pid] ?? 0}
                      max={maxC}
                      onChange={(count) => setQty(item.pid, count)}
                    />
                  ) : (
                    <span>已退货</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className={styles.totalBox}>
        <div className={styles.totalItem}>
          <span>共</span>
          <span> {amount}</span>
          <span>件</span>
        </div>
        <div className={styles.totalRight}>
          <div className={styles.totalPrice}>
            <span>￥</span>
            <span>{total}</span>
          </div>
          <button type="button" className={styles.totalBtn} disabled={submitting} onClick={() => void refunder()}>
            退货
          </button>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default RefunderApplyPage;
