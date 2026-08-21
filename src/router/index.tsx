import { HashRouter, Route, Routes } from "react-router-dom";
import AuthGuard from "@/router/AuthGuard";
import HomePage from "@/pages/home/HomePage";
import LoginPage from "@/pages/login/LoginPage";
import RegisterPage from "@/pages/register/RegisterPage";
import LikePage from "@/pages/like/LikePage";
import ShopPage from "@/pages/shop/ShopPage";
import ProfilePage from "@/pages/profile/ProfilePage";
import UpdateProfilePage from "@/pages/profile/UpdateProfilePage";
import UnBoundPage from "@/pages/profile/UnBoundPage";
import OrderCardPage from "@/pages/order/OrderCardPage";
import OrderDetailPage from "@/pages/order/OrderDetailPage";
import RefunderApplyPage from "@/pages/order/RefunderApplyPage";
import RefunderDetailPage from "@/pages/order/RefunderDetailPage";
import RefunderListPage from "@/pages/order/RefunderListPage";
import EditOrderPage from "@/pages/order/EditOrderPage";
import PaymentPage from "@/pages/order/PaymentPage";
import ConfirmPayPage from "@/pages/confirmPay/ConfirmPayPage";
import AddressAllPage from "@/pages/address/AddressAllPage";
import WechatCallbackPage from "@/pages/login/WechatCallbackPage";
import WechatBoundPage from "@/pages/login/WechatBoundPage";

const AppRouter = () => {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AuthGuard />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/like" element={<LikePage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/updateProfile" element={<UpdateProfilePage />} />
          <Route path="/unBound" element={<UnBoundPage />} />
          <Route path="/orderCard" element={<OrderCardPage />} />
          <Route path="/orderDetail/:id" element={<OrderDetailPage />} />
          <Route path="/refunderApply/:id" element={<RefunderApplyPage />} />
          <Route path="/refunderDetail/:id" element={<RefunderDetailPage />} />
          <Route path="/editOrder/:id" element={<EditOrderPage />} />
          <Route path="/payment/:id" element={<PaymentPage />} />
          <Route path="/refunderList" element={<RefunderListPage />} />
          <Route path="/addressAll" element={<AddressAllPage />} />
          <Route path="/confirmPay" element={<ConfirmPayPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth/callback/:token" element={<WechatCallbackPage />} />
          <Route path="/wechat/bound" element={<WechatBoundPage />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default AppRouter;
