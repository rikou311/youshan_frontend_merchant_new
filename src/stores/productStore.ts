import { create } from "zustand";
import { queryProductCategories } from "@/api/categoryApi";
import { selectByParam, getCommodityById } from "@/api/productApi";
import { updateLike } from "@/api/likeApi";
import type { CommodityCategory, MerchantCommodity } from "@/types/product";

interface ProductState {
  products: MerchantCommodity[];
  currentItem: MerchantCommodity | null;
  commodityCategory: CommodityCategory[];
  categoryList: string[];
  hasMore: boolean[];
  pages: number[];
  rows: number;
  searchItem: string;
  categoryIndex: number;
  loading: boolean;
  setSearchItem: (value: string) => void;
  setCategoryIndex: (index: number) => void;
  setProductCount: (item: MerchantCommodity, count: number) => void;
  fetchCategories: () => Promise<void>;
  resetAndFetch: () => Promise<void>;
  fetchMore: (index?: number) => Promise<void>;
  toggleLike: (pid: number) => Promise<void>;
  fetchCommodityById: (id: number) => Promise<void>;
}

const defaultRows = 10;

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  currentItem: null,
  commodityCategory: [],
  categoryList: [],
  hasMore: [],
  pages: [],
  rows: defaultRows,
  searchItem: "",
  categoryIndex: 0,
  loading: false,
  setSearchItem: (value) => set({ searchItem: value }),
  setCategoryIndex: (index) => set({ categoryIndex: index }),
  setProductCount: (item, count) => {
    set({
      products: get().products.map((product) =>
        product.id === item.id ? { ...product, count } : product,
      ),
    });
  },
  fetchCategories: async () => {
    const res = await queryProductCategories();
    if (res.status === 200) {
      const list = res.data.data ?? [];
      set({
        commodityCategory: list,
        categoryList: list.map((item) => item.type),
        hasMore: list.map(() => true),
        pages: list.map(() => 0),
      });
    }
  },
  resetAndFetch: async () => {
    const { categoryList, categoryIndex, searchItem, rows } = get();
    if (!categoryList.length) return;
    const hasMore = categoryList.map(() => true);
    const pages = categoryList.map(() => 0);
    set({ products: [], hasMore, pages, loading: true });
    try {
      const para = {
        page: 1,
        rows,
        condition: {
          title: searchItem,
          category: categoryList[categoryIndex],
        },
      };
      const res = await selectByParam(para);
      if (res.data.success) {
        const list = res.data.results ?? [];
        const nextPages = [...pages];
        const nextHasMore = [...hasMore];
        if (list.length > 0) nextPages[categoryIndex] = 1;
        if (list.length < rows) nextHasMore[categoryIndex] = false;
        set({ products: list, pages: nextPages, hasMore: nextHasMore });
      }
    } finally {
      set({ loading: false });
    }
  },
  fetchMore: async (index) => {
    const {
      categoryList,
      categoryIndex,
      searchItem,
      pages,
      hasMore,
      products,
      loading,
    } = get();
    const targetIndex = index ?? categoryIndex;
    if (!categoryList.length || loading || !hasMore[targetIndex]) return;

    const pageHeight = document.documentElement.scrollHeight - 96 - 40 - 42 - 55 - 10;
    const rows = pageHeight < 850 ? 10 : 20;
    const nextPage = (pages[targetIndex] || 0) + 1;
    set({ loading: true, rows });
    try {
      const res = await selectByParam({
        page: nextPage,
        rows,
        condition: {
          title: searchItem,
          category: categoryList[targetIndex],
        },
      });
      if (res.data.success) {
        const list = res.data.results ?? [];
        const nextPages = [...pages];
        const nextHasMore = [...hasMore];
        if (list.length > 0) nextPages[targetIndex] = nextPage;
        if (list.length < rows) nextHasMore[targetIndex] = false;
        set({
          products: products.concat(list),
          pages: nextPages,
          hasMore: nextHasMore,
        });
      }
    } finally {
      set({ loading: false });
    }
  },
  toggleLike: async (pid) => {
    const res = await updateLike({ pid });
    if (res.data.success) {
      const result = res.data.results;
      set({
        products: get().products.map((product) =>
          product.id === pid
            ? { ...product, love: result === "DELETE" ? null : pid }
            : product,
        ),
      });
    }
  },
  fetchCommodityById: async (id) => {
    const res = await getCommodityById(id);
    if (res.data.success) {
      set({ currentItem: res.data.results });
    }
  },
}));
