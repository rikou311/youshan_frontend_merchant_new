import request from "@/api/request";
import type { JsonResult } from "@/types/common";
import type { PaymentMethod } from "@/types/payment";

export const getAllPayment = () =>
  request.post<JsonResult<PaymentMethod[]>>("/apis/youshan-m/payment/getAllPayment");
