import { useProductStore } from "@/stores/productStore";
import ProductCount from "@/components/ProductCount/ProductCount";
import ProductThumb from "@/components/ProductThumb/ProductThumb";
import type { MerchantCommodity } from "@/types/product";
import likeIcon from "@/assets/imgs/home/like.svg";
import unlikeIcon from "@/assets/imgs/home/unlike1.svg";
import styles from "./ProductCard.module.scss";

interface ProductCardProps {
  itemData: MerchantCommodity;
}

const ProductCard = ({ itemData }: ProductCardProps) => {
  const toggleLike = useProductStore((state) => state.toggleLike);

  return (
    <div className={styles.shopListBox}>
      <div className={styles.shopList}>
        <div className={styles.shopImg}>
          <ProductThumb src={itemData.image} />
        </div>
        <div className={styles.shopDes}>
          <p>
            {itemData.title}{" "}
            {String(itemData.home).includes("3") ? (
              <span className={styles.newTag}>活动</span>
            ) : null}
          </p>
          <p>
            {itemData.total}
            {itemData.unit}
          </p>
          <p>￥{itemData.price}</p>
          <div className={styles.shopCount}>
            {itemData.total > 0 ? <ProductCount itemData={itemData} /> : "暂无产品"}
          </div>
        </div>
      </div>
      <div className={styles.shopLike} onClick={() => void toggleLike(itemData.id)}>
        <img src={itemData.love ? likeIcon : unlikeIcon} alt="" />
      </div>
    </div>
  );
};

export default ProductCard;
