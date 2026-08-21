import { LOGIN_STATE_KEY, LOGIN_TOKEN_KEY } from "@/constants/storage";
import { deleteCookie, setCookie } from "@/utils/cookie";

export const getLoginToken = () => localStorage.getItem(LOGIN_TOKEN_KEY);

export const isLoggedIn = () =>
  localStorage.getItem(LOGIN_STATE_KEY) === "true" && Boolean(getLoginToken());

export const saveLogin = (token: string) => {
  setCookie(LOGIN_TOKEN_KEY, token, 7);
  setCookie(LOGIN_STATE_KEY, "true", 7);
  localStorage.setItem(LOGIN_TOKEN_KEY, token);
  localStorage.setItem(LOGIN_STATE_KEY, "true");
};

export const clearLogin = () => {
  localStorage.removeItem(LOGIN_TOKEN_KEY);
  localStorage.setItem(LOGIN_STATE_KEY, "false");
  deleteCookie(LOGIN_TOKEN_KEY);
  deleteCookie(LOGIN_STATE_KEY);
};

export const redirectToLogin = () => {
  window.location.href = "/#/login";
};
