import { useEffect, useState } from "react";
import { Layout, Typography, Modal, Spin } from "antd";
import AppFooter from "@/components/AppFooter/AppFooter";
import AddToCartDrawer from "@/components/AddToCartDrawer/AddToCartDrawer";
import ProductThumb from "@/components/ProductThumb/ProductThumb";
import { useLikeStore } from "@/stores/likeStore";
import type { MerchantCommodity } from "@/types/product";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./LikePage.module.scss";

const { Header } = Layout;
const { Title } = Typography;

const LikeItem = ({ itemData }: { itemData: MerchantCommodity }) => {
  const removeLike = useLikeStore((state) => state.removeLike);
  const [visible, setVisible] = useState(false);

  const remove = () => {
    Modal.confirm({
      content: "是否移除此商品？",
      okText: "确定",
      cancelText: "取消",
      onOk: () => removeLike(itemData.id),
    });
  };

  return (
    <div className={styles.itemBox}>
      <div className={styles.shopImg}>
        <ProductThumb src={itemData.image} />
      </div>
      <div className={styles.shopDes}>
        <div className={styles.shopNameRemove}>
          <p className={styles.title} title={itemData.title}>
            {itemData.title}
          </p>
          <div className={styles.removeBtn} onClick={remove}>
            <p>移除</p>
          </div>
        </div>
        <p />
        <p>￥{itemData.price}</p>
        <div className={styles.shopCount}>
          <div className={styles.orderAgain} onClick={() => setVisible(true)}>
            添加购物车
          </div>
        </div>
        <AddToCartDrawer itemData={itemData} open={visible} onClose={() => setVisible(false)} />
      </div>
    </div>
  );
};

const LikePage = () => {
  const likes = useLikeStore((state) => state.likes);
  const loading = useLikeStore((state) => state.loading);
  const fetchLikes = useLikeStore((state) => state.fetchLikes);

  useEffect(() => {
    void fetchLikes();
  }, [fetchLikes]);

  return (
    <div className={styles.like}>
      <Header className={styles.header}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <Title level={4}>我的收藏</Title>
      </Header>
      <div className={styles.list}>
        {loading ? <Spin /> : likes.map((item) => <LikeItem key={item.id} itemData={item} />)}
      </div>
      <AppFooter />
    </div>
  );
};

export default LikePage;
