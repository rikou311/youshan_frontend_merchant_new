import { NavLink } from "react-router-dom";
import { useCartStore } from "@/stores/cartStore";
import styles from "./AppFooter.module.scss";

const AppFooter = () => {
  const cartAmount = useCartStore((state) => state.cartAmount);

  return (
    <div className={styles.footerBox}>
      <div>
        <NavLink to="/" className={styles.fontcolor} end>
          <i className="iconfont icon-home" />
          <p>首页</p>
        </NavLink>
      </div>
      <div className={styles.shopEntry}>
        <NavLink to="/shop" className={styles.fontcolor}>
          <i className="iconfont icon-shop" />
          <p>购物车</p>
        </NavLink>
        <span>{cartAmount}</span>
      </div>
      <div>
        <NavLink to="/like" className={styles.fontcolor}>
          <i className="iconfont icon-mall" />
          <p>我的收藏</p>
        </NavLink>
      </div>
      <div>
        <NavLink to="/profile" className={styles.fontcolor}>
          <i className="iconfont icon-profile" />
          <p>我的</p>
        </NavLink>
      </div>
    </div>
  );
};

export default AppFooter;
