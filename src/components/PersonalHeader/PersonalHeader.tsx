import { useUserStore } from "@/stores/userStore";
import logo from "@/assets/imgs/logo/logo3.png";
import styles from "./PersonalHeader.module.scss";

interface PersonalHeaderProps {
  large?: boolean;
}

const PersonalHeader = ({ large = false }: PersonalHeaderProps) => {
  const profile = useUserStore((state) => state.profile);

  return (
    <div className={`${styles.personalBox} ${large ? styles.large : ""}`}>
      <div className={styles.personalAvatar}>
        <img src={logo} alt="" style={{ objectFit: "cover" }} />
        <div className={styles.personalName}>
          <p className={styles.pBlack}>
            {profile.unick} （积分：{profile.point}）
          </p>
        </div>
      </div>
    </div>
  );
};

export default PersonalHeader;
