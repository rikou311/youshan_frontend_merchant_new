import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isLoggedIn } from "@/utils/auth";

const PUBLIC_PATHS = ["/login", "/register", "/auth/callback", "/wechat/bound"];

const isPublicPath = (pathname: string) =>
  PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));

const AuthGuard = () => {
  const location = useLocation();
  const loggedIn = isLoggedIn();

  if (!loggedIn && !isPublicPath(location.pathname)) {
    return <Navigate to="/login" replace />;
  }

  if (loggedIn && (location.pathname === "/login" || location.pathname === "/register")) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AuthGuard;
