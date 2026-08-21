export interface JsonResult<T = unknown> {
  success: boolean;
  msg: string;
  results: T;
  extra?: unknown;
  coordinate?: unknown;
  status?: string;
  sessionOut?: boolean;
  total?: number;
  totalPage?: number;
  start?: number;
  limit?: number;
}

export interface PageCondition<T> {
  page: number;
  rows: number;
  condition: T;
}
