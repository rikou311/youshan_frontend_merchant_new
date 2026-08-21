import request from "@/api/request";
import type { JsonResult, PageCondition } from "@/types/common";
import type { MerchantAddress } from "@/types/order";

interface AddressQueryResult {
  address: MerchantAddress[];
  user: { address?: string };
}

export interface Postcode {
  id: string;
  postcode: string;
  prefecture: string;
  city: string;
  town: string;
}

export const queryAddressByUid = () =>
  request.post<JsonResult<AddressQueryResult>>("/apis/youshan-m/merchantaddress/queryByUid");

export const saveAddress = (data: MerchantAddress) =>
  request.post<JsonResult<unknown>>("/apis/youshan-m/merchantaddress/saveAddress", data);

export const delAddress = (id: string | number) =>
  request.post<JsonResult<unknown>>("/apis/youshan-m/merchantaddress/delAddress", { id });

export const selectPostcodeByParam = (
  para: PageCondition<{ postcode: string }> & { sort?: { prop: string; order: string } },
) => request.post<JsonResult<Postcode[]>>("/apis/youshan-m/postcode/selectByParam", para);
