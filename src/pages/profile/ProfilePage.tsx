import { useNavigate } from "react-router-dom";
import { Image } from "antd";
import { useState } from "react";
import AppFooter from "@/components/AppFooter/AppFooter";
import PersonalHeader from "@/components/PersonalHeader/PersonalHeader";
import { useUserStore } from "@/stores/userStore";
import profilerIcon from "@/assets/imgs/profile/baidao.png";
import hisShopping from "@/assets/imgs/profile/hisShopping.png";
import personalCenter from "@/assets/imgs/profile/personal-center.png";
import addressIcon from "@/assets/imgs/profile/address.png";
import logoutIcon from "@/assets/imgs/profile/logout.png";
import morethen from "@/assets/imgs/profile/morethen.png";
import uzengzhqr from "@/assets/imgs/logo/uzengzhqr.jpg";
import styles from "./ProfilePage.module.scss";

const ProfilePage = () => {
  const navigate = useNavigate();
  const logout = useUserStore((state) => state.logout);
  const [imgVisible, setImgVisible] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      window.location.href = "/#/login";
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className={styles.profile}>
      <div className={styles.profileHeader}>
        <img src={profilerIcon} alt="" />
        <p>Profile</p>
      </div>
      <PersonalHeader large />
      <div className={styles.profileList}>
        <div onClick={() => navigate("/orderCard")}>
          <div>
            <img src={hisShopping} alt="" />
            <p>订单管理</p>
          </div>
          <img src={morethen} alt="" />
        </div>
        <div onClick={() => navigate("/refunderList")}>
          <div>
            <img src={hisShopping} alt="" />
            <p>退货管理</p>
          </div>
          <img src={morethen} alt="" />
        </div>
        <div onClick={() => navigate("/addressAll")}>
          <div>
            <img src={addressIcon} alt="" />
            <p>地址管理</p>
          </div>
          <img src={morethen} alt="" />
        </div>
        <div onClick={() => navigate("/updateProfile")}>
          <div>
            <img src={personalCenter} alt="" />
            <p>修改个人信息</p>
          </div>
          <img src={morethen} alt="" />
        </div>
        <div onClick={() => setImgVisible(true)}>
          <div>
            <img src={personalCenter} alt="" />
            <p>联系客服人员</p>
          </div>
          <img src={morethen} alt="" />
        </div>
        <div onClick={() => navigate("/unBound")}>
          <div>
            <img src={personalCenter} alt="" />
            <p>取消绑定</p>
          </div>
          <img src={morethen} alt="" />
        </div>
        <div onClick={() => void handleLogout()}>
          <div>
            <img src={logoutIcon} alt="" />
            <p>登出</p>
          </div>
          <img src={morethen} alt="" />
        </div>
      </div>
      <AppFooter />
      <Image
        src={uzengzhqr}
        style={{ display: "none" }}
        preview={{
          visible: imgVisible,
          src: uzengzhqr,
          onVisibleChange: (visible) => setImgVisible(visible),
        }}
      />
    </div>
  );
};

export default ProfilePage;
