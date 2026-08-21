import request from "@/api/request";

export interface DictionaryItem {
  id: string;
  display: string;
  value: string;
}

export const queryByGroupIds = (groupIds: string[]) =>
  request.post<Record<string, DictionaryItem[]>>("/apis/common/dictionary/queryByGroupIds", groupIds);
