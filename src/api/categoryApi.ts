import request from "@/api/request";
import type { CommodityCategory } from "@/types/product";

interface CategoryResponse {
  data: CommodityCategory[];
}

export const queryProductCategories = () =>
  request.get<CategoryResponse>("/commons/jee-fk-permit/category/queryP", {
    params: { kind: 1 },
  });
