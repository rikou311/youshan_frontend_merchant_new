import { useEffect, useRef } from "react";
import { Tabs, Spin } from "antd";
import PersonalHeader from "@/components/PersonalHeader/PersonalHeader";
import SearchBar from "@/components/SearchBar/SearchBar";
import ProductCard from "@/components/ProductCard/ProductCard";
import AppFooter from "@/components/AppFooter/AppFooter";
import { useProductStore } from "@/stores/productStore";
import styles from "./HomePage.module.scss";

const HomePage = () => {
  const {
    products,
    commodityCategory,
    categoryList,
    categoryIndex,
    hasMore,
    searchItem,
    loading,
    fetchCategories,
    resetAndFetch,
    fetchMore,
    setCategoryIndex,
  } = useProductStore();
  const listRef = useRef<HTMLDivElement>(null);
  const fetchingRef = useRef(false);

  useEffect(() => {
    if (categoryList.length === 0) {
      void fetchCategories();
    }
  }, [categoryList.length, fetchCategories]);

  useEffect(() => {
    if (categoryList.length === 0) return;
    void resetAndFetch();
  }, [searchItem, categoryList.length, resetAndFetch]);

  const handleTabChange = (key: string) => {
    const index = commodityCategory.findIndex((item) => String(item.id) === key);
    if (index < 0) return;
    setCategoryIndex(index);
    const currentType = commodityCategory[index].type;
    const exists = products.some(
      (item) => Number(item.category) === Number(currentType),
    );
    if (!exists) {
      void fetchMore(index);
    }
  };

  const handleScroll = () => {
    const el = listRef.current;
    if (!el || fetchingRef.current || loading || !hasMore[categoryIndex]) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 40) {
      fetchingRef.current = true;
      void fetchMore().finally(() => {
        fetchingRef.current = false;
      });
    }
  };

  const currentCategory = commodityCategory[categoryIndex];
  const visibleProducts = currentCategory
    ? products.filter((prod) => currentCategory.type === prod.category)
    : [];

  return (
    <>
      <PersonalHeader />
      <SearchBar />
      <div className={styles.home}>
        <div className={styles.tabsBox}>
          <Tabs
            activeKey={currentCategory ? String(currentCategory.id) : undefined}
            onChange={handleTabChange}
            items={commodityCategory.map((item) => ({
              key: String(item.id),
              label: (
                <div className={styles.tabLabel}>
                  <img src={item.image} alt="" />
                  <p>{item.title}</p>
                </div>
              ),
            }))}
          />
          <div className={styles.productList} ref={listRef} onScroll={handleScroll}>
            {visibleProducts.map((prod) => (
              <ProductCard key={prod.id} itemData={prod} />
            ))}
            {loading ? (
              <div className={styles.loading}>
                <Spin />
              </div>
            ) : null}
            {!loading && visibleProducts.length === 0 ? (
              <div className={styles.loading}>暂无商品</div>
            ) : null}
          </div>
        </div>
      </div>
      <AppFooter />
    </>
  );
};

export default HomePage;
