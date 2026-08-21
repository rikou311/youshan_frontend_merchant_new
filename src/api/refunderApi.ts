import request from "@/api/request";
import type { JsonResult, PageCondition } from "@/types/common";
import type { MerchantRefunder, RefunderQuery } from "@/types/refunder";

export const createRefunder = (id: number | string, object: Record<string, number>) =>
  request.post<JsonResult<MerchantRefunder>>("/apis/youshan-m/merchantrefunder/createRefunder", {
    id,
    object,
  });

export const getRefunder = (para: PageCondition<RefunderQuery>) =>
  request.post<JsonResult<MerchantRefunder[]>>("/apis/youshan-m/merchantrefunder/getRefunder", para);

export const getRefunderById = (rid: number | string) =>
  request.post<JsonResult<MerchantRefunder>>("/apis/youshan-m/merchantrefunder/getRefunderById", {
    rid,
  });

export const cancelRefunder = (rid: number | string) =>
  request.post<JsonResult<MerchantRefunder>>("/apis/youshan-m/merchantrefunder/cancelRefunder", {
    rid,
  });

export const updateRefunder = (para: { rid: number | string; memo: string }) =>
  request.post<JsonResult<MerchantRefunder>>("/apis/youshan-m/merchantrefunder/updateRefunder", para);
