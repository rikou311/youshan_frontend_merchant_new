import type { Fare } from "@/types/fare";

export const groupFares = (list: Fare[]) => {
  const byType: Record<number, Fare[]> = {};
  list.forEach((ele) => {
    byType[ele.type] = byType[ele.type] ?? [];
    byType[ele.type].push(ele);
  });

  const fareCODOb: Record<string, Fare> = {};
  const fareKFOb: Record<string, Fare> = {};
  const fareLimitADDRESSOb: Record<string, Fare> = {};

  (byType[0] ?? []).forEach((ele) => {
    fareCODOb[ele.title.split("_")[1] || "无限"] = ele;
  });
  (byType[2] ?? []).forEach((ele) => {
    fareKFOb[ele.title] = ele;
  });
  [3, 4, 5].forEach((type) => {
    (byType[type] ?? []).forEach((ele) => {
      fareLimitADDRESSOb[ele.title] = ele;
    });
  });

  return { fareCODOb, fareKFOb, fareLimitADDRESSOb };
};

export const calcCodSvf = (pay: string | number | undefined, amount: number, fareCODOb: Record<string, Fare>) => {
  if (String(pay) !== "3") return 0;
  for (const key of Object.keys(fareCODOb)) {
    if (key !== "无限" && amount <= Number(key)) {
      return fareCODOb[key].fare;
    }
    if (key === "无限") {
      return fareCODOb[key].fare;
    }
  }
  return 0;
};

export const calcAddressFare = (
  prefecture: string | undefined,
  totalToYn: number,
  fareLimitADDRESSOb: Record<string, Fare>,
  fareKFOb: Record<string, Fare>,
) => {
  if (!prefecture) return { yf: 0, kf: 0 };
  const limit = fareLimitADDRESSOb[prefecture];
  if (limit && totalToYn < Number(limit.display)) {
    return { yf: limit.fare, kf: fareKFOb["冷冻"]?.fare ?? 0 };
  }
  return { yf: 0, kf: 0 };
};
