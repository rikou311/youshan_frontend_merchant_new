import { useState } from "react";
import { Button, Drawer, Modal, message } from "antd";
import { useCartStore } from "@/stores/cartStore";
import type { MerchantCommodity } from "@/types/product";
import styles from "./AddToCartDrawer.module.scss";

interface AddToCartDrawerProps {
  itemData: MerchantCommodity;
  open: boolean;
  onClose: () => void;
}

const AddToCartDrawer = ({ itemData, open, onClose }: AddToCartDrawerProps) => {
  const addCartState = useCartStore((state) => state.addCartState);
  const addToCart = useCartStore((state) => state.addToCart);
  const [input, setInput] = useState(1);

  const decrement = () => {
    if (!addCartState) return;
    if (input === 1) return;
    setInput(input - 1 >= 1 ? input - 1 : 0);
  };

  const increment = () => {
    if (!addCartState) return;
    const count = input + 1;
    if (itemData.total >= count) {
      setInput(count);
    }
  };

  const handleAdd = () => {
    Modal.confirm({
      content: "是否添加此商品？",
      okText: "确定",
      cancelText: "取消",
      onOk: () => {
        addToCart(itemData, input);
        message.success("已添加一个到购物车");
        setInput(1);
        onClose();
      },
    });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      height="30vh"
      title={null}
      styles={{
        body: {
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#624545",
        },
      }}
    >
      <div className={styles.shopCount}>
        {itemData.total > 0 ? (
          <div className={styles.countBox}>
            <button type="button" className={styles.minus} onClick={decrement} aria-label="减少">
              −
            </button>
            <input
              min={0}
              type="number"
              value={input}
              className={styles.input}
              onChange={(e) => {
                const num = Number(e.target.value) >= 0 ? Number(e.target.value) : 0;
                setInput(num);
              }}
            />
            <button type="button" className={styles.plus} onClick={increment} aria-label="增加">
              +
            </button>
          </div>
        ) : (
          "暂无产品"
        )}
        <div className={styles.actions}>
          <Button type="primary" onClick={handleAdd}>
            添加购物车
          </Button>
          <Button
            onClick={() => {
              setInput(1);
              onClose();
            }}
          >
            取消
          </Button>
        </div>
      </div>
    </Drawer>
  );
};

export default AddToCartDrawer;
