import { Button, Form, Input, Modal, message } from "antd";
import { LockOutlined, UserOutlined, MailOutlined, MobileOutlined, ShopOutlined, HomeOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import { register } from "@/api/authApi";
import logo from "@/assets/imgs/logo/logo1.png";
import styles from "./RegisterPage.module.scss";
import { useState } from "react";
import type { RegisterForm } from "@/types/user";

const RegisterPage = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const onFinish = async (values: RegisterForm) => {
    setSubmitting(true);
    try {
      const val = await register(values);
      if (val.data.success) {
        Modal.success({
          content: String(val.data.results),
          onOk: () => navigate("/login"),
        });
        return;
      }
      message.error(String(val.data.results));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.register}>
      <div className={styles.loginLogo}>
        <img src={logo} alt="" onClick={() => navigate("/")} />
      </div>
      <Form name="register" initialValues={{ uname: "" }} onFinish={(values) => void onFinish(values)}>
        <Form.Item name="unick" rules={[{ required: true, message: "请输入店铺名称!" }]}>
          <Input prefix={<ShopOutlined />} placeholder="店铺名称" autoComplete="off" />
        </Form.Item>
        <Form.Item name="name">
          <Input prefix={<HomeOutlined />} placeholder="公司名" autoComplete="off" />
        </Form.Item>
        <Form.Item
          name="uname"
          rules={[
            { required: true, message: "请输入用户名!" },
            { pattern: /^[a-zA-Z0-9]+$/, message: "用户名只能包含英文字符和数字!" },
          ]}
        >
          <Input prefix={<UserOutlined />} placeholder="用户名" autoComplete="off" />
        </Form.Item>
        <Form.Item name="upass" rules={[{ required: true, message: "请输入您的密码！" }]}>
          <Input prefix={<LockOutlined />} type="password" placeholder="密码" autoComplete="new-password" />
        </Form.Item>
        <Form.Item name="umail">
          <Input prefix={<MailOutlined />} placeholder="邮箱" autoComplete="off" />
        </Form.Item>
        <Form.Item name="phone" rules={[{ required: true, message: "请输入电话!" }]}>
          <Input prefix={<MobileOutlined />} placeholder="电话" />
        </Form.Item>
        <Form.Item>
          <Link to="/login">已有账号？立即登录!</Link>
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={submitting} block>
            立即注册
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default RegisterPage;
