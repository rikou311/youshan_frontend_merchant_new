import type { MerchantOrder, OrderLine } from "@/types/order";

export const parseOrderLines = (raw?: string | Record<string, OrderLine>): Record<string, OrderLine> => {
  if (!raw) return {};
  const data = typeof raw === "string" ? (JSON.parse(raw) as Record<string, OrderLine | string>) : { ...raw };
  const result: Record<string, OrderLine> = {};
  Object.keys(data).forEach((key) => {
    const item = data[key];
    result[key] = typeof item === "string" ? (JSON.parse(item) as OrderLine) : item;
  });
  return result;
};

export const calcProductTotals = (products: Record<string, OrderLine>) => {
  let total = 0;
  let totalToYn = 0;
  let amount = 0;
  Object.values(products).forEach((item) => {
    const line = item.price * item.count;
    total += line;
    amount += item.count;
    if (item.home === "" || item.home === null || (item.home && !String(item.home).includes("3"))) {
      totalToYn += line;
    }
  });
  return { total, totalToYn, amount };
};

export const calcTaxTotal = (products: Record<string, OrderLine>) => {
  let tax = 0;
  Object.values(products).forEach((item) => {
    tax += ((item.tax ?? 0) * item.count * item.price) / 100;
  });
  return Math.ceil(tax);
};

export const calcPayAmount = (order: MerchantOrder) => {
  let taxTotal = 0;
  try {
    taxTotal = calcTaxTotal(parseOrderLines(order.data));
  } catch {
    taxTotal = 0;
  }
  return (
    (order.total ?? 0) +
    taxTotal +
    (order.yf ?? 0) +
    (order.svf ?? 0) +
    ((order.lc ?? 0) + (order.ld ?? 0)) -
    (order.point ?? 0)
  );
};
