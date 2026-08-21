import { create } from "zustand";
import { clearLogin, isLoggedIn, saveLogin } from "@/utils/auth";
import { getUserInfo, updateUserInfo } from "@/api/profileApi";
import { logout as logoutApi } from "@/api/authApi";
import type { MerchantUser } from "@/types/user";

interface UserState {
  loggedIn: boolean;
  profile: MerchantUser;
  profileLoading: boolean;
  setLoggedIn: (loggedIn: boolean) => void;
  loginSuccess: (token: string) => void;
  logout: () => Promise<void>;
  fetchUserInfo: () => Promise<void>;
  saveProfile: (data: MerchantUser) => Promise<boolean>;
}

const emptyProfile: MerchantUser = {
  uname: "",
  unick: "",
  upass: "",
  phone: "",
  name: "",
  wechat: "",
  memo: "",
  socialtype: "",
  zip: "",
  address: "",
  money: 0,
  point: 0,
};

export const useUserStore = create<UserState>((set) => ({
  loggedIn: isLoggedIn(),
  profile: emptyProfile,
  profileLoading: false,
  setLoggedIn: (loggedIn) => set({ loggedIn }),
  loginSuccess: (token) => {
    saveLogin(token);
    set({ loggedIn: true });
  },
  logout: async () => {
    try {
      await logoutApi();
    } finally {
      clearLogin();
      set({ loggedIn: false, profile: emptyProfile });
    }
  },
  fetchUserInfo: async () => {
    set({ profileLoading: true });
    try {
      const res = await getUserInfo();
      if (res.data.success) {
        set({ profile: { ...res.data.results, upass: "" } });
      }
    } finally {
      set({ profileLoading: false });
    }
  },
  saveProfile: async (data) => {
    set({ profileLoading: true });
    try {
      const res = await updateUserInfo(data);
      if (res.data.success) {
        set({ profile: { ...data, upass: "" } });
        return true;
      }
      return false;
    } finally {
      set({ profileLoading: false });
    }
  },
}));
