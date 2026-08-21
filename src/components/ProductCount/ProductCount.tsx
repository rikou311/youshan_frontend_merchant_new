import { useEffect, useState } from "react";
import { useCartStore } from "@/stores/cartStore";
import { useProductStore } from "@/stores/productStore";
import type { MerchantCommodity } from "@/types/product";
import styles from "./ProductCount.module.scss";

interface ProductCountProps {
  itemData: MerchantCommodity;
}

const ProductCount = ({ itemData }: ProductCountProps) => {
  const cart = useCartStore((state) => state.cart);
  const addCartState = useCartStore((state) => state.addCartState);
  const adjustQty = useCartStore((state) => state.adjustQty);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const setProductCount = useProductStore((state) => state.setProductCount);
  const [input, setInput] = useState(0);

  useEffect(() => {
    setInput(cart[`PID${itemData.id}`]?.count ?? 0);
  }, [cart, itemData]);

  const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = Number(e.target.value) >= 0 ? Number(e.target.value) : 0;
    const next = num <= itemData.total ? num : itemData.total;
    setInput(next);
    adjustQty(itemData, next);
    setProductCount(itemData, next);
  };

  const decrement = () => {
    if (!addCartState) return;
    if (input === 0) return;
    const num = input - 1 >= 1 ? input - 1 : 0;
    if (num > 0) {
      adjustQty(itemData, num);
    } else {
      removeFromCart(itemData);
    }
    setProductCount(itemData, num);
    setInput(num);
  };

  const increment = () => {
    if (!addCartState) return;
    const num = input + 1;
    if (itemData.total >= num) {
      setInput(num);
      adjustQty(itemData, num);
      setProductCount(itemData, num);
    }
  };

  return (
    <div className={styles.countBox}>
      <button type="button" className={styles.minus} onClick={decrement} aria-label="减少">
        −
      </button>
      <input
        min={0}
        type="number"
        name="qty"
        value={input}
        onChange={onChangeHandler}
        className={styles.input}
      />
      <button type="button" className={styles.plus} onClick={increment} aria-label="增加">
        +
      </button>
    </div>
  );
};

export default ProductCount;
