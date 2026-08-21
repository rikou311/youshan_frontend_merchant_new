export const pad2 = (n: number) => String(n).padStart(2, "0");

export const formatTimestamp = (
  date: string | number | Date | null | undefined,
  format = "YYYY-MM-DD HH:mm:ss",
) => {
  if (date === null || date === undefined || date === "") return "";
  const d = date instanceof Date ? date : new Date(Number(date));
  if (Number.isNaN(d.getTime())) return "";
  const map: Record<string, string> = {
    YYYY: String(d.getFullYear()),
    MM: pad2(d.getMonth() + 1),
    DD: pad2(d.getDate()),
    HH: pad2(d.getHours()),
    mm: pad2(d.getMinutes()),
    ss: pad2(d.getSeconds()),
  };
  return format.replace(/YYYY|MM|DD|HH|mm|ss/g, (token) => map[token]);
};

export const dayStartMs = (date: Date) =>
  new Date(`${formatTimestamp(date, "YYYY-MM-DD")} 00:00:00`).getTime();

export const dayEndMs = (date: Date) =>
  new Date(`${formatTimestamp(date, "YYYY-MM-DD")} 23:59:59`).getTime();
