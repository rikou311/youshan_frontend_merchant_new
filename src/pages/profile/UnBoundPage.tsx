import { useEffect, useState } from "react";
import { Button, Modal, message } from "antd";
import { WechatOutlined } from "@ant-design/icons";
import { getBoundList, unboundAccount, type BoundAccount } from "@/api/authApi";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./UnBoundPage.module.scss";

const boundTypeLabel = (type: number) => {
  if (type === 0) return "（PC端）";
  if (type === 2) return "（小程序）";
  return "（移动端）";
};

const UnBoundPage = () => {
  const [boundList, setBoundList] = useState<BoundAccount[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void getBoundList({}).then((response) => {
      if (response.data.success) {
        setBoundList(response.data.results ?? []);
      }
    });
  }, []);

  const unBound = (token: string) => {
    Modal.confirm({
      title: "确认解除绑定",
      content: "您确定要解除此绑定吗？",
      okText: "确定",
      cancelText: "取消",
      onOk: async () => {
        setLoading(true);
        try {
          await unboundAccount(token);
          setBoundList((prev) => prev.filter((item) => item.token !== token));
        } catch {
          message.error("解除绑定失败");
        } finally {
          setLoading(false);
        }
      },
    });
  };

  return (
    <div className={styles.page}>
      <div className={styles.name}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>取消绑定</p>
      </div>
      <div className={styles.buttons}>
        {boundList.map((item) => (
          <Button
            loading={loading}
            key={item.token}
            type="primary"
            className={styles.wechatBtn}
            onClick={() => unBound(item.token)}
            icon={<WechatOutlined style={{ fontSize: 20 }} />}
          >
            解除登录{boundTypeLabel(item.type)}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default UnBoundPage;
