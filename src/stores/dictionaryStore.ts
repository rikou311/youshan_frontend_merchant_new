import { create } from "zustand";
import { queryByGroupIds } from "@/api/dictionaryApi";

type DictMap = Record<string, string>;

const toMap = (list: { value: string; display: string }[] = []): DictMap =>
  list.reduce<DictMap>((acc, curr) => {
    acc[curr.value] = curr.display;
    return acc;
  }, {});

interface DictionaryState {
  orderState: DictMap;
  logisticsType: DictMap;
  shtimeType: DictMap;
  refunderState: DictMap;
  fetchOrderState: () => Promise<void>;
  fetchLogisticsType: () => Promise<void>;
  fetchShtimeType: () => Promise<void>;
  fetchRefunderState: () => Promise<void>;
}

export const useDictionaryStore = create<DictionaryState>((set, get) => ({
  orderState: {},
  logisticsType: {},
  shtimeType: {},
  refunderState: {},
  fetchOrderState: async () => {
    if (Object.keys(get().orderState).length > 0) return;
    const val = await queryByGroupIds(["order_status"]);
    if (val.status === 200) {
      set({ orderState: toMap(val.data.order_status) });
    }
  },
  fetchLogisticsType: async () => {
    if (Object.keys(get().logisticsType).length > 0) return;
    const val = await queryByGroupIds(["logistics_type"]);
    if (val.status === 200) {
      set({ logisticsType: toMap(val.data.logistics_type) });
    }
  },
  fetchShtimeType: async () => {
    if (Object.keys(get().shtimeType).length > 0) return;
    const val = await queryByGroupIds(["take_time_type_merchant"]);
    if (val.status === 200) {
      set({ shtimeType: toMap(val.data.take_time_type_merchant) });
    }
  },
  fetchRefunderState: async () => {
    if (Object.keys(get().refunderState).length > 0) return;
    const val = await queryByGroupIds(["refunder_state"]);
    if (val.status === 200) {
      set({ refunderState: toMap(val.data.refunder_state) });
    }
  },
}));
