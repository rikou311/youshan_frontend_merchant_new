import request from "@/api/request";
import type { JsonResult } from "@/types/common";
import type { MerchantCommodity } from "@/types/product";

export const queryLikeCommoditys = (para: Record<string, never> | object = {}) =>
  request.post<JsonResult<MerchantCommodity[]>>(
    "/apis/youshan-m/merchantlike/queryLikeCommoditys",
    para,
  );

export const updateLike = (like: { pid: number }) =>
  request.post<JsonResult<string>>("/apis/youshan-m/merchantlike/updateLike", like);

export const delLike = (pid: number) =>
  request.post<JsonResult<string>>("/apis/youshan-m/merchantlike/delLike", { pid });
