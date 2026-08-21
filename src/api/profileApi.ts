import request from "@/api/request";
import type { JsonResult } from "@/types/common";
import type { MerchantUser } from "@/types/user";

export const getUserInfo = () =>
  request.post<JsonResult<MerchantUser>>("/apis/youshan-m/merchantuser/getUserInfo");

export const getPoint = () =>
  request.get<JsonResult<number>>("/apis/youshan-m/merchantuser/getPoint");

export const updateUserInfo = (data: MerchantUser) =>
  request.post<JsonResult<unknown>>("/apis/youshan-m/merchantuser/updateUserInfo", data);
