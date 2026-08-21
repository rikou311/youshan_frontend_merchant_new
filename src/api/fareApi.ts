import request from "@/api/request";
import type { JsonResult } from "@/types/common";
import type { Fare } from "@/types/fare";

export const getAllFare = () => request.post<JsonResult<Fare[]>>("/apis/youshan-m/fare/getAllFare");
