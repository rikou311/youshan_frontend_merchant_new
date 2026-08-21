import { useEffect, useState } from "react";
import styles from "./ProductThumb.module.scss";

const isValidImageSrc = (src?: string | null) => {
  const text = String(src ?? "").trim();
  return text !== "" && text !== "null" && text !== "undefined";
};

const ProductThumb = ({
  src,
  size = "default",
}: {
  src?: string | null;
  size?: "default" | "sm";
}) => {
  const [failed, setFailed] = useState(false);
  const validSrc = isValidImageSrc(src) ? String(src).trim() : "";

  useEffect(() => {
    setFailed(false);
  }, [validSrc]);

  const wrapClass = size === "sm" ? `${styles.thumb} ${styles.sm}` : styles.thumb;

  if (!validSrc || failed) {
    return (
      <div className={wrapClass}>
        <span className={styles.placeholder}>暂无图片</span>
      </div>
    );
  }

  return (
    <div className={wrapClass}>
      <img src={validSrc} alt="" onError={() => setFailed(true)} />
    </div>
  );
};

export default ProductThumb;
