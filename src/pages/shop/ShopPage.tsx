import AppFooter from "@/components/AppFooter/AppFooter";
import CartItem from "@/components/CartItem/CartItem";
import { useCartStore } from "@/stores/cartStore";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./ShopPage.module.scss";
import { Link } from "react-router-dom";

const ShopPage = () => {
  const total = useCartStore((state) => state.total);
  const cartAmount = useCartStore((state) => state.cartAmount);
  const cartProducts = useCartStore((state) => state.cartProducts);

  return (
    <div className={styles.shopBox}>
      <div className={styles.shopBack}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>购物车</p>
      </div>
      <div className={styles.boxList}>
        {cartProducts.map((cp) => (
          <CartItem key={cp.id} itemData={cp} />
        ))}
      </div>
      <div className={styles.totalBox}>
        <div className={styles.totalItem}>
          <span>共</span>
          <span> {cartAmount}</span>
          <span>件</span>
        </div>
        <div className={styles.totalRight}>
          <div className={styles.totalPrice}>
            <span>￥</span>
            <span>{total}</span>
          </div>
          <Link to="/confirmPay" className={styles.totalBtn}>
            結算
          </Link>
        </div>
      </div>
      <AppFooter />
    </div>
  );
};

export default ShopPage;
