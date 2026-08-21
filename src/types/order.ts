export interface MerchantAddress {
  id?: number | string;
  uname?: string;
  postcode?: string;
  city?: string;
  town?: string;
  prefecture?: string;
  address?: string;
  building?: string;
  roomnumber?: string;
  phone?: string;
  receive?: string;
  socialtype?: number | string | null;
  socialaccount?: string | null;
  wechat?: string;
  uid?: number;
  state?: number;
}

export interface OrderLine {
  pid: number;
  title: string;
  count: number;
  unit: string;
  price: number;
  total: number;
  pident?: string;
  tax?: number;
  taxtype?: number;
  home?: string | null;
  image?: string;
  refund?: number;
}

export interface MerchantOrder {
  id: number;
  paid?: number;
  payid?: string;
  status: number;
  uid?: number;
  pay?: string;
  payNm?: string;
  uname?: string;
  umail?: string;
  mobile?: string;
  name?: string;
  phone?: string;
  city?: string;
  zip?: string;
  address?: string;
  pi?: string;
  total: number;
  svf?: number;
  memo?: string | null;
  data?: string;
  authenappend?: string;
  authenmodify?: string;
  wuliu?: string;
  yf?: number;
  ld?: number;
  lc?: number;
  shtime?: string;
  rate?: number;
  ordernumber?: string;
  addressid?: string | number;
  point?: number;
  merchantAddressModel?: MerchantAddress;
  wechat?: string;
}

export interface OrderQuery {
  status: string;
  searchFDate: number | "";
  searchSDate: number | "";
}
