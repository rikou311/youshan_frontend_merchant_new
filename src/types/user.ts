export interface MerchantUser {
  id?: number;
  uname: string;
  unick: string;
  upass?: string;
  phone?: string;
  name?: string;
  wechat?: string;
  memo?: string;
  socialtype?: number | string;
  zip?: string;
  address?: string;
  money?: number;
  point?: number;
  umail?: string;
}

export interface LoginForm {
  uname: string;
  upass: string;
  code: string;
  rememberMe?: boolean;
}

export interface RegisterForm {
  unick: string;
  name?: string;
  uname: string;
  upass: string;
  umail?: string;
  phone: string;
}
