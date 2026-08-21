import request from "@/api/request";
import type { JsonResult } from "@/types/common";
import type { LoginForm, RegisterForm } from "@/types/user";

export interface BoundAccount {
  token: string;
  type: number;
}

export const getCaptchaCode = () =>
  request.get<JsonResult<string>>("/apis/common/index/code");

export const login = (values: LoginForm) =>
  request.post<JsonResult<string>>("/apis/common/index/login", values);

export const register = (values: RegisterForm) =>
  request.post<JsonResult<string>>("/apis/common/merchantuseradd/add", values);

export const boundWechat = (values: { uname: string; upass: string; token: string }) =>
  request.post<JsonResult<string>>("/apis/common/wxlogin/boundWechat", values);

export const boundWechatGzh = (values: { uname: string; upass: string; token: string }) =>
  request.post<JsonResult<string>>("/apis/common/wxlogin/boundWechatGzh", values);

export const logout = () =>
  request.post<JsonResult<string>>("/apis/common/index/logout");

export const getBoundList = (para: object = {}) =>
  request.post<JsonResult<BoundAccount[]>>("/apis/common/index/boundList", para);

export const unboundAccount = (token: string) =>
  request.post<JsonResult<string>>("/apis/common/index/unbound", { token });
