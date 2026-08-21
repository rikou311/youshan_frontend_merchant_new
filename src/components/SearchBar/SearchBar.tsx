import { useEffect, useState } from "react";
import { useProductStore } from "@/stores/productStore";
import styles from "./SearchBar.module.scss";

const SearchBar = () => {
  const [keyword, setKeyword] = useState("");
  const setSearchItem = useProductStore((state) => state.setSearchItem);

  useEffect(() => {
    const debounceTimer = window.setTimeout(() => {
      setSearchItem(keyword);
    }, 500);
    return () => window.clearTimeout(debounceTimer);
  }, [keyword, setSearchItem]);

  return (
    <div className={styles.searchBox}>
      <i className="iconfont icon-search" />
      <input
        placeholder="鴨脖"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
      />
    </div>
  );
};

export default SearchBar;
