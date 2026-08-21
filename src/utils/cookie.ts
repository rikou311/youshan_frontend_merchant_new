export const setCookie = (
  name: string,
  value: string,
  days?: number,
  options: {
    path?: string;
    sameSite?: "Lax" | "Strict" | "None";
    secure?: boolean;
    domain?: string;
  } = {},
) => {
  const opts = {
    path: "/",
    sameSite: "Lax" as const,
    secure: false,
    domain: undefined as string | undefined,
    ...options,
  };

  const parts = [`${name}=${encodeURIComponent(value)}`];

  if (days) {
    const date = new Date();
    const ms = days * 24 * 60 * 60 * 1000;
    date.setTime(date.getTime() + ms);
    parts.push(`expires=${date.toUTCString()}`);
    parts.push(`max-age=${Math.floor(ms / 1000)}`);
  }

  if (opts.path) parts.push(`path=${opts.path}`);
  if (opts.domain) parts.push(`domain=${opts.domain}`);
  if (opts.sameSite) parts.push(`samesite=${opts.sameSite}`);
  if (opts.secure) parts.push("secure");

  document.cookie = parts.join("; ");
};

export const getCookie = (name: string): string | null => {
  const nameEQ = `${name}=`;
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i += 1) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
  }
  return null;
};

export const deleteCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
};

export const syncLoginFromCookieToLocalStorage = () => {
  const loginState = getCookie("loginState");
  const loginToken = getCookie("loginToken");
  if (loginState === "true" && loginToken) {
    localStorage.setItem("loginState", "true");
    localStorage.setItem("loginToken", loginToken);
    return true;
  }
  return false;
};
