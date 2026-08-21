export const appEnv = import.meta.env.VITE_APP_ENV || "dev";
export const isPro = appEnv === "pro";

export const apiOrigin = import.meta.env.VITE_API_ORIGIN || "";
export const commonOrigin = import.meta.env.VITE_COMMON_ORIGIN || "";
