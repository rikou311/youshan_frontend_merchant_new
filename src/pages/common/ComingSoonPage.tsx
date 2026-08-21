import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./ComingSoonPage.module.scss";

interface ComingSoonPageProps {
  title: string;
}

const ComingSoonPage = ({ title }: ComingSoonPageProps) => {
  return (
    <div className={styles.page}>
      <div className={styles.name}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>{title}</p>
      </div>
      <p className={styles.tip}>该页面将按旧项目继续迁移，暂未实现。</p>
    </div>
  );
};

export default ComingSoonPage;
