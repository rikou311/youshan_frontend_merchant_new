import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Image } from "antd";
import { MessageOutlined, WechatOutlined } from "@ant-design/icons";
import { saveLogin, clearLogin } from "@/utils/auth";
import uzengzhqr from "@/assets/imgs/logo/uzengzhqr.jpg";

const WechatCallbackPage = () => {
  const navigate = useNavigate();
  const { token = "" } = useParams();
  const [msg, setMsg] = useState("还未通过审批，请耐心等待或联系客服人员");
  const [imgVisible, setImgVisible] = useState(false);
  const [msgState, setMsgState] = useState(false);

  useEffect(() => {
    if (token.startsWith("Bearer_")) {
      const loginToken = token.replace("Bearer_", "Bearer ");
      saveLogin(loginToken);
      navigate("/");
      return;
    }

    let nextMsg = token.replace("error_", "");
    let unboundToken = "";
    if (nextMsg.startsWith("WECHATUNBOUND")) {
      unboundToken = nextMsg.split("_token_")[1] ?? "";
      nextMsg = "WECHATUNBOUND";
    }

    switch (nextMsg) {
      case "UNDERREVIEW":
        setMsg("还未通过审批，请耐心等待或联系客服人员");
        setMsgState(true);
        break;
      case "UNALLOWED":
        setMsg("您的账号已被禁用，请联系客服人员");
        setMsgState(true);
        break;
      case "WECHATUNBOUND":
        navigate(`/wechat/bound?token=${unboundToken}`);
        setMsgState(true);
        break;
      default:
        setMsg(nextMsg);
        setMsgState(true);
    }
    clearLogin();
  }, [navigate, token]);

  if (!msgState) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh", color: "#fff" }}>
        <div>处理中...</div>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center", display: "flex", alignItems: "center", justifyContent: "center", height: "100vh" }}>
      <div style={{ width: "60%", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <MessageOutlined />
        {msg}
        <Button type="primary" onClick={() => setImgVisible(true)}>
          <WechatOutlined />
          联系客服人员
        </Button>
        <Button type="primary" onClick={() => navigate("/login")}>
          返回
        </Button>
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
    </div>
  );
};

export default WechatCallbackPage;
