export interface MerchantRefunder {
  rid: number;
  createtime?: string;
  updatetime?: string;
  total: number;
  rate?: number;
  data?: string;
  memo?: string | null;
  state?: number;
  category?: number;
  creater?: string;
  updater?: string;
  uid?: number;
  oid?: number;
  refunded?: number;
}

export interface RefunderQuery {
  state: string;
  searchFDate: number | "";
  searchSDate: number | "";
}

export interface RefunderLine {
  pid: number;
  title: string;
  count: number;
  price: number;
  total?: number;
  unit?: string;
  tax?: number;
  home?: string | null;
}
