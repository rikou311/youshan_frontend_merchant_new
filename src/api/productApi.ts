import request from "@/api/request";
import type { JsonResult, PageCondition } from "@/types/common";
import type { MerchantCommodity, ProductQuery } from "@/types/product";

export const selectByParam = (para: PageCondition<ProductQuery>) =>
  request.post<JsonResult<MerchantCommodity[]>>(
    "/apis/youshan-m/merchantcommodity/selectByParam",
    para,
  );

export const getCommodityById = (id: number) =>
  request.get<JsonResult<MerchantCommodity>>(
    `/apis/youshan-m/merchantcommodity/getCommodityById/${id}`,
  );

export const getListByIds = (ids: number[]) =>
  request.post<JsonResult<MerchantCommodity[]>>(
    "/apis/youshan-m/merchantcommodity/getListByIds",
    ids,
  );

export const getImageByIds = (ids: number[]) =>
  request.post<JsonResult<Record<string, MerchantCommodity>>>(
    "/apis/youshan-m/merchantcommodity/getImage",
    ids,
  );
