import { useEffect, useRef, useState } from "react";
import { LockOutlined, UserOutlined, QrcodeOutlined, MessageOutlined, WechatOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Image, message } from "antd";
import { Link, useNavigate } from "react-router-dom";
import CaptchaImage, { type CaptchaImageHandle } from "@/components/CaptchaImage/CaptchaImage";
import { login } from "@/api/authApi";
import { useUserStore } from "@/stores/userStore";
import { clearLogin } from "@/utils/auth";
import logo from "@/assets/imgs/logo/logo1.png";
import uzengzhqr from "@/assets/imgs/logo/uzengzhqr.jpg";
import styles from "./LoginPage.module.scss";

const LoginPage = () => {
  const navigate = useNavigate();
  const loginSuccess = useUserStore((state) => state.loginSuccess);
  const captchaRef = useRef<CaptchaImageHandle>(null);
  const [msg, setMsg] = useState("还未通过审批，请耐心等待或联系客服人员");
  const [msgState, setMsgState] = useState(false);
  const [imgVisible, setImgVisible] = useState(false);
  const [isWechatModalVisible, setIsWechatModalVisible] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const currentDomain = window.location.origin;

  useEffect(() => {
    setIsMobile(/Mobile|Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  }, []);

  const onFinish = async (values: { uname: string; upass: string; code: string }) => {
    setSubmitting(true);
    try {
      const val = await login(values);
      if (val.data.success) {
        loginSuccess(val.data.results);
        setMsgState(false);
        navigate("/");
        window.location.reload();
        return;
      }

      switch (val.data.results) {
        case "UNDERREVIEW":
          setMsg("还未通过审批，请耐心等待或联系客服人员");
          setMsgState(true);
          break;
        case "UNALLOWED":
          setMsg("您的账号已被禁用，请联系客服人员");
          setMsgState(true);
          break;
        default:
          message.error(String(val.data.results));
          setMsgState(false);
      }
      clearLogin();
      captchaRef.current?.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  const handleWechatLogin = () => {
    if (isMobile) {
      const appId = "wxf0fe34088924cfe4";
      const redirectUri = encodeURIComponent(`${currentDomain}/apis/common/wxlogin/redirectGzh`);
      const stateUri = encodeURIComponent("auth/callback/");
      window.location.href = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_base&state=${stateUri}#wechat_redirect`;
      return;
    }
    setIsWechatModalVisible(true);
  };

  const getWechatQRCodeUrl = () => {
    const appId = "wxbe97a9719af17188";
    const redirectUri = encodeURIComponent(`${currentDomain}/apis/common/wxlogin/redirect`);
    const stateUri = encodeURIComponent("auth/callback/");
    return `https://open.weixin.qq.com/connect/qrconnect?appid=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_login&state=${stateUri}#wechat_redirect`;
  };

  if (msgState) {
    return (
      <div className={styles.msgWrap}>
        <div className={styles.msgInner}>
          <MessageOutlined />
          {msg}
          <Button type="primary" className={styles.loginFormButton} onClick={() => setImgVisible(true)}>
            <WechatOutlined />
            联系客服人员
          </Button>
          <Button type="primary" className={styles.loginFormButton} onClick={() => setMsgState(false)}>
            返回
          </Button>
          <Image src={uzengzhqr} style={{ display: "none" }} preview={{
            visible: imgVisible,
            src: uzengzhqr,
            onVisibleChange: (visible) => setImgVisible(visible),
          }} />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.login}>
      <div className={styles.loginLogo}>
        <img src={logo} alt="" />
      </div>
      <div className={styles.welcome}>
        <p>爱 尚 鴨</p>
      </div>
      <Form
        name="normal_login"
        className={styles.loginForm}
        initialValues={{ rememberMe: true }}
        onFinish={(values) => void onFinish(values)}
      >
        <Form.Item
          name="uname"
          rules={[
            { required: true, message: "请输入用户名" },
            { pattern: /^[a-zA-Z0-9]+$/, message: "用户名只能包含英文字符和数字!" },
          ]}
        >
          <Input autoComplete="username" prefix={<UserOutlined />} placeholder="用户名" />
        </Form.Item>
        <Form.Item name="upass" rules={[{ required: true, message: "请输入您的密码！" }]}>
          <Input prefix={<LockOutlined />} type="password" placeholder="密码" autoComplete="current-password" />
        </Form.Item>
        <div className={styles.codeBox}>
          <Form.Item name="code" rules={[{ required: true, message: "请输入验证码！" }]}>
            <Input prefix={<QrcodeOutlined />} type="text" placeholder="验证码" />
          </Form.Item>
          <CaptchaImage ref={captchaRef} />
        </div>
        <Form.Item>
          <Button type="primary" htmlType="submit" className={styles.loginFormButton} loading={submitting}>
            登录
          </Button>
          <Link to="/register">立即注册!</Link>
        </Form.Item>
        <Form.Item>
          <div className={styles.loginMethods}>
            <div className={styles.thirdPartyTitle}>第三方登录</div>
            <Button icon={<WechatOutlined />} onClick={handleWechatLogin} className={styles.wechatLoginBtn} shape="circle" size="large" />
          </div>
          <Modal
            title="微信扫码登录"
            open={isWechatModalVisible}
            onCancel={() => setIsWechatModalVisible(false)}
            footer={null}
            centered
          >
            <div className={styles.wechatQrcodeContainer}>
              <iframe
                title="wechat-login"
                src={getWechatQRCodeUrl()}
                style={{ backgroundColor: "#ddd", border: 0 }}
                width={300}
                height={400}
              />
            </div>
          </Modal>
        </Form.Item>
      </Form>
    </div>
  );
};

export default LoginPage;
