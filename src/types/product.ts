export interface MerchantCommodity {
  id: number;
  title: string;
  weight?: string;
  home?: string | null;
  special?: string;
  brand?: string;
  vender?: string;
  pid?: string;
  fl?: string;
  banner?: string;
  image: string;
  image1?: string;
  image2?: string;
  image3?: string;
  image4?: string;
  image5?: string;
  price: number;
  priced?: number;
  unit: string;
  viewed?: number;
  sold?: number;
  total: number;
  summary?: string;
  content?: string;
  serviceview?: string;
  category: string;
  limittime?: string;
  tax?: number;
  taxtype?: number;
  count?: number;
  cid?: string;
  userid?: number;
  uname?: string;
  love?: number | null;
  limitcount?: number;
}

export interface ProductQuery {
  title: string;
  category: string;
}

export interface CommodityCategory {
  id: number;
  title: string;
  image: string;
  type: string;
  url?: string;
  pid?: number;
  kind?: number;
}
