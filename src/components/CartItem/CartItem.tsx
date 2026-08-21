import ProductCount from "@/components/ProductCount/ProductCount";
import ProductThumb from "@/components/ProductThumb/ProductThumb";
import { useCartStore } from "@/stores/cartStore";
import { useProductStore } from "@/stores/productStore";
import { useLikeStore } from "@/stores/likeStore";
import type { MerchantCommodity } from "@/types/product";
import styles from "@/pages/shop/ShopPage.module.scss";

const CartItem = ({ itemData }: { itemData: MerchantCommodity }) => {
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const setProductCount = useProductStore((state) => state.setProductCount);
  const setLikeCount = useLikeStore((state) => state.setLikeCount);

  const remove = () => {
    removeFromCart(itemData);
    setProductCount(itemData, 0);
    setLikeCount(itemData, 0);
  };

  return (
    <div className={styles.cartItem}>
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
        <p>
          ￥{itemData.price}
          {String(itemData.home).includes("3") ? <span className={styles.newTag}>活动</span> : null}
        </p>
        <div className={styles.shopCount}>
          <ProductCount itemData={itemData} />
        </div>
      </div>
    </div>
  );
};

export default CartItem;
