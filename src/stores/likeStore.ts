import { create } from "zustand";
import { delLike, queryLikeCommoditys } from "@/api/likeApi";
import type { MerchantCommodity } from "@/types/product";

interface LikeState {
  likes: MerchantCommodity[];
  loading: boolean;
  fetchLikes: () => Promise<void>;
  removeLike: (pid: number) => Promise<void>;
  setLikeCount: (item: MerchantCommodity, count: number) => void;
}

export const useLikeStore = create<LikeState>((set, get) => ({
  likes: [],
  loading: false,
  fetchLikes: async () => {
    set({ loading: true });
    try {
      const res = await queryLikeCommoditys({});
      if (res.data.success) {
        set({ likes: res.data.results ?? [] });
      }
    } finally {
      set({ loading: false });
    }
  },
  removeLike: async (pid) => {
    const res = await delLike(pid);
    if (res.data.success) {
      set({ likes: get().likes.filter((item) => item.id !== pid) });
    }
  },
  setLikeCount: (item, count) => {
    set({
      likes: get().likes.map((like) =>
        like.id === item.id ? { ...like, count } : like,
      ),
    });
  },
}));
