import request from "@/api/request";
import type { JsonResult, PageCondition } from "@/types/common";
import type { MerchantOrder, OrderQuery } from "@/types/order";

export const getOrder = (para: PageCondition<OrderQuery>) =>
  request.post<JsonResult<MerchantOrder[]>>("/apis/youshan-m/merchantorder/getOrder", para);

export const getOrderById = (id: number | string) =>
  request.post<JsonResult<MerchantOrder>>("/apis/youshan-m/merchantorder/getOrderById", { id });

export const getOrderWithImageById = (id: number | string) =>
  request.post<JsonResult<MerchantOrder>>("/apis/youshan-m/merchantorder/getOrderWithImageById", {
    id,
  });

export const updateOrderById = (data: Partial<MerchantOrder> & { data?: string }) =>
  request.post<JsonResult<MerchantOrder>>("/apis/youshan-m/merchantorder/updateOrderById", data);

export const createOrder = (data: Record<string, unknown>) =>
  request.post<JsonResult<MerchantOrder>>("/apis/youshan-m/merchantorder/createOrder", data);
