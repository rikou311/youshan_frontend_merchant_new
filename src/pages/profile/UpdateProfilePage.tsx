import { useEffect, useState } from "react";
import { Button, Form, Input, Modal, Select, message } from "antd";
import { EyeInvisibleOutlined, EyeTwoTone } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useUserStore } from "@/stores/userStore";
import { queryByGroupIds, type DictionaryItem } from "@/api/dictionaryApi";
import type { MerchantUser } from "@/types/user";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./UpdateProfilePage.module.scss";

const UpdateProfilePage = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm<MerchantUser>();
  const profile = useUserStore((state) => state.profile);
  const fetchUserInfo = useUserStore((state) => state.fetchUserInfo);
  const saveProfile = useUserStore((state) => state.saveProfile);
  const profileLoading = useUserStore((state) => state.profileLoading);
  const [socialType, setSocialType] = useState<DictionaryItem[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [upassConfirm, setUpassConfirm] = useState("");
  const [pendingValues, setPendingValues] = useState<MerchantUser | null>(null);

  useEffect(() => {
    void fetchUserInfo();
  }, [fetchUserInfo]);

  useEffect(() => {
    form.setFieldsValue({
      ...profile,
      upass: "",
      socialtype:
        profile.socialtype !== undefined && profile.socialtype !== null && profile.socialtype !== ""
          ? String(profile.socialtype)
          : undefined,
    });
  }, [form, profile]);

  useEffect(() => {
    void queryByGroupIds(["social_type"]).then((val) => {
      if (val.status === 200) {
        setSocialType(val.data.social_type ?? []);
      }
    });
  }, []);

  const submit = (val: MerchantUser) => {
    if (val.upass) {
      setPendingValues(val);
      setUpassConfirm("");
      setConfirmOpen(true);
      return;
    }
    void update(val);
  };

  const update = async (val: MerchantUser) => {
    const ok = await saveProfile(val);
    if (ok) {
      message.success("保存成功");
    }
  };

  const confirmPsw = () => {
    if (!pendingValues) return;
    if (upassConfirm !== pendingValues.upass) {
      message.error("确认密码必须与密码相同");
      return;
    }
    void update(pendingValues);
    setConfirmOpen(false);
  };

  return (
    <div className={styles.page}>
      <div className={styles.name}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>修改个人中心</p>
      </div>
      <div className={styles.formWrap}>
        <Form
          form={form}
          layout="vertical"
          onFinish={(val) => submit({ ...profile, ...val })}
        >
          <Form.Item name="uname" label="用户名">
            <Input readOnly autoComplete="username" />
          </Form.Item>
          <Form.Item
            name="upass"
            label="密码"
            rules={[{ min: 6, message: "密码长度至少为6个字符" }]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Form.Item name="unick" label="商家名称" rules={[{ required: true, message: "请输入商家名称" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="电话" rules={[{ required: true, message: "请输入联系电话" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="name" label="姓名" rules={[{ required: true, message: "请输入姓名" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="zip" label="邮编">
            <Input />
          </Form.Item>
          <Form.Item name="socialtype" label="社交APP">
            <Select
              placeholder="请选择社交APP"
              options={socialType.map((op) => ({
                value: String(op.value),
                label: op.display,
              }))}
            />
          </Form.Item>
          <Form.Item name="wechat" label="社交账号" rules={[{ required: true, message: "请输入微信" }]}>
            <Input />
          </Form.Item>
          <Form.Item name="memo" label="备注">
            <Input />
          </Form.Item>
          <div className={styles.actions}>
            <Button onClick={() => navigate("/profile")}>取消</Button>
            <Button type="primary" htmlType="submit" loading={profileLoading}>
              确认
            </Button>
          </div>
        </Form>
      </div>
      <Modal
        title="密码确认"
        open={confirmOpen}
        onCancel={() => {
          setUpassConfirm("");
          setConfirmOpen(false);
        }}
        onOk={confirmPsw}
        okText="确定"
        cancelText="取消"
      >
        <Input.Password
          value={upassConfirm}
          onChange={(e) => setUpassConfirm(e.target.value)}
          placeholder="请再次输入密码"
          iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
        />
      </Modal>
    </div>
  );
};

export default UpdateProfilePage;
