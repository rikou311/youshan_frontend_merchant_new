import { useEffect, useState } from "react";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Form, Input, message } from "antd";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { boundWechat, boundWechatGzh } from "@/api/authApi";
import { useUserStore } from "@/stores/userStore";
import logo from "@/assets/imgs/logo/logo1.png";
import styles from "./LoginPage.module.scss";

const WechatBoundPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const loginSuccess = useUserStore((state) => state.loginSuccess);
  const [isMobile, setIsMobile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setIsMobile(/Mobile|Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const onFinish = async (values: { uname: string; upass: string }) => {
    if (!token) return;
    setSubmitting(true);
    try {
      const payload = { ...values, token };
      const res = isMobile ? await boundWechatGzh(payload) : await boundWechat(payload);
      if (res.data.success) {
        message.success("绑定成功");
        loginSuccess(res.data.results);
        navigate("/");
        window.location.reload();
        return;
      }
      message.error(String(res.data.results || res.data.msg));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.login}>
      <div className={styles.loginLogo}>
        <img src={logo} alt="" />
      </div>
      <div className={styles.welcome}>
        <p>爱 尚 鴨</p>
        <p style={{ fontSize: "0.8rem" }}>(微信账号绑定)</p>
      </div>
      <Form onFinish={(values) => void onFinish(values)}>
        <Form.Item name="uname" rules={[{ required: true, message: "请输入用户名" }]}>
          <Input prefix={<UserOutlined />} placeholder="用户名" />
        </Form.Item>
        <Form.Item name="upass" rules={[{ required: true, message: "请输入您的密码！" }]}>
          <Input prefix={<LockOutlined />} type="password" placeholder="密码" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={submitting} className={styles.loginFormButton}>
            绑定并登录
          </Button>
          <Link to="/login">返回登录</Link>
        </Form.Item>
      </Form>
    </div>
  );
};

export default WechatBoundPage;
