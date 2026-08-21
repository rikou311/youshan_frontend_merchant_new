import type { MerchantCommodity } from "./product";

export interface CartItem {
  id: string;
  pid: number;
  pident: string;
  image: string;
  title: string;
  price: number;
  count: number;
  total: number;
  category: string;
  home?: string | null;
}

export type CartMap = Record<string, CartItem>;

export interface CartProduct extends MerchantCommodity {}
