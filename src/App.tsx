import { useEffect } from "react";
import AppRouter from "@/router";
import { syncLoginFromCookieToLocalStorage } from "@/utils/cookie";
import { isLoggedIn } from "@/utils/auth";
import { useCartStore } from "@/stores/cartStore";
import { useUserStore } from "@/stores/userStore";

const App = () => {
  const hydrate = useCartStore((state) => state.hydrate);
  const fetchUserInfo = useUserStore((state) => state.fetchUserInfo);
  const setLoggedIn = useUserStore((state) => state.setLoggedIn);

  useEffect(() => {
    const synced = syncLoginFromCookieToLocalStorage();
    if (synced || isLoggedIn()) {
      setLoggedIn(true);
      void fetchUserInfo();
      hydrate();
    }
  }, [fetchUserInfo, hydrate, setLoggedIn]);

  return <AppRouter />;
};

export default App;
