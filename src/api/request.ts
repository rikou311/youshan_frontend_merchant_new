import axios, { type InternalAxiosRequestConfig } from "axios";
import { message } from "antd";
import { getCookie } from "@/utils/cookie";
import { clearLogin, redirectToLogin } from "@/utils/auth";
import { LOGIN_STATE_KEY, LOGIN_TOKEN_KEY } from "@/constants/storage";
import { apiOrigin, commonOrigin } from "@/config/env";
import type { JsonResult } from "@/types/common";

const instance = axios.create({
  timeout: 30000,
});

const applyOrigin = (config: InternalAxiosRequestConfig) => {
  const url = config.url ?? "";
  if (apiOrigin && url.startsWith("/apis")) {
    config.baseURL = apiOrigin;
    config.url = url.replace(/^\/apis/, "");
    return;
  }
  if (commonOrigin && url.startsWith("/commons")) {
    config.baseURL = commonOrigin;
    config.url = url.replace(/^\/commons/, "");
  }
};

const isAnonymousUrl = (url = "") =>
  url.endsWith("/code") ||
  url.startsWith("/apis/common/") ||
  url.startsWith("/commons/jee-fk-permit") ||
  url.startsWith("/common/") ||
  url.startsWith("/jee-fk-permit");

instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    applyOrigin(config);
    if (isAnonymousUrl(config.url)) {
      return config;
    }

    const cookieLoginState = getCookie("loginState");
    const cookieToken = getCookie("loginToken");
    if (cookieLoginState === "true" && cookieToken) {
      localStorage.setItem(LOGIN_STATE_KEY, "true");
      localStorage.setItem(LOGIN_TOKEN_KEY, cookieToken);
    }

    const loginToken = localStorage.getItem(LOGIN_TOKEN_KEY);
    if (!loginToken || loginToken === "null" || loginToken === "undefined") {
      localStorage.removeItem(LOGIN_TOKEN_KEY);
      redirectToLogin();
      return Promise.reject(new Error("未登录或登录已过期"));
    }

    config.headers.Authorization = loginToken;
    return config;
  },
  (err) => {
    message.error("请求发送失败");
    return Promise.reject(err);
  },
);

instance.interceptors.response.use(
  (res) => {
    const data = res.data as JsonResult | undefined;
    if (data && data.success === false) {
      if (data.results === "logout") {
        clearLogin();
        redirectToLogin();
      }
    }
    return res;
  },
  (err) => {
    if (err?.response?.status === 401) {
      redirectToLogin();
    }
    return Promise.reject(err);
  },
);

export default instance;
