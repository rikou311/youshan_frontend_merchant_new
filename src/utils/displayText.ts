export const displayText = (value?: string | number | null) => {
  if (value === null || value === undefined) return "";
  const text = String(value).trim();
  if (text === "" || text === "null" || text === "undefined") return "";
  return text;
};

export const joinDisplayText = (...parts: Array<string | number | null | undefined>) =>
  parts.map(displayText).filter(Boolean).join(" ");
