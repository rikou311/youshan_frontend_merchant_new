import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Checkbox, Col, Form, Input, Modal, Row, Select, message } from "antd";
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled, PlusOutlined } from "@ant-design/icons";
import { queryByGroupIds, type DictionaryItem } from "@/api/dictionaryApi";
import {
  delAddress,
  queryAddressByUid,
  saveAddress,
  selectPostcodeByParam,
  type Postcode,
} from "@/api/addressApi";
import type { MerchantAddress } from "@/types/order";
import { displayText, joinDisplayText } from "@/utils/displayText";
import backW from "@/assets/imgs/details/back-w.svg";
import styles from "./AddressAllPage.module.scss";

interface AddressFormValues {
  id?: string | number;
  receive?: string;
  phone?: string;
  socialtype?: string;
  socialaccount?: string;
  postcode?: string;
  prefecture?: string;
  city?: string;
  town?: string;
  address?: string;
  building?: string;
  roomnumber?: string;
  state?: number | string | boolean;
}

const AddressCard = ({
  address,
  onEdit,
  onDelete,
}: {
  address: MerchantAddress;
  onEdit: () => void;
  onDelete: () => void;
}) => {
  return (
    <Card className={styles.card}>
      <div className={styles.delete}>
        <DeleteOutlined onClick={onDelete} style={{ color: "#e36049" }} />
      </div>
      <div className={styles.content}>
        <Row justify="space-between" align="middle">
          <Col>
            <p className={styles.name}>
              {displayText(address.receive)} {address.state === 1 ? "( 默认地址 )" : ""}
            </p>
          </Col>
          <Col>
            <p className={styles.phone}>{displayText(address.phone)}</p>
          </Col>
        </Row>
        <p className={styles.addressText}>
          {joinDisplayText(
            address.postcode,
            address.prefecture,
            address.city,
            address.town,
            address.address,
          )}
        </p>
      </div>
      <div className={styles.edit}>
        <EditOutlined onClick={onEdit} />
      </div>
    </Card>
  );
};

const AddressAllPage = () => {
  const [addresses, setAddresses] = useState<MerchantAddress[]>([]);
  const [form] = Form.useForm<AddressFormValues>();
  const [visible, setVisible] = useState(false);
  const [editingAddress, setEditingAddress] = useState<MerchantAddress | null>(null);
  const [option, setOption] = useState<Postcode[]>([]);
  const [socialType, setSocialType] = useState<DictionaryItem[]>([]);
  const [def, setDef] = useState(false);
  const [saving, setSaving] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const initAddress = useCallback(async () => {
    const val = await queryAddressByUid();
    if (val.data.success) {
      setAddresses(val.data.results.address ?? []);
    }
  }, []);

  useEffect(() => {
    void queryByGroupIds(["social_type"]).then((val) => {
      if (val.status === 200) {
        setSocialType(val.data.social_type ?? []);
      }
    });
    void initAddress();
  }, [initAddress]);

  const addAddress = () => {
    setEditingAddress(null);
    setDef(false);
    form.setFieldsValue({
      id: "",
      receive: "",
      phone: "",
      socialtype: "0",
      socialaccount: "",
      postcode: "",
      prefecture: "",
      city: "",
      town: "",
      address: "",
      building: "",
      roomnumber: "",
      state: "",
    });
    setOption([]);
    setVisible(true);
  };

  const handleAddAddress = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const values = await form.validateFields();
      const payload: MerchantAddress = {
        ...editingAddress,
        ...values,
        socialtype: values.socialtype,
        state: def || (!editingAddress && addresses.length === 0) ? 1 : 0,
      };
      if (!editingAddress) {
        payload.id = "";
      }
      await saveAddress(payload);
      setVisible(false);
      form.resetFields();
      setEditingAddress(null);
      await initAddress();
      message.success("保存成功");
    } catch {
      message.error("保存失败，请联系客服");
    } finally {
      setSaving(false);
    }
  };

  const deleteAddress = (id?: string | number) => {
    if (id === undefined) return;
    Modal.confirm({
      title: "你确定要删除吗？",
      icon: <ExclamationCircleFilled />,
      okText: "Yes",
      okType: "danger",
      cancelText: "No",
      onOk: async () => {
        const val = await delAddress(id);
        if (val.data.success) {
          setAddresses((prev) => prev.filter((addr) => addr.id !== id));
          message.success("删除成功");
        }
      },
    });
  };

  const editAddress = (address: MerchantAddress) => {
    form.setFieldsValue({
      id: address.id,
      receive: displayText(address.receive),
      phone: displayText(address.phone),
      socialtype: address.socialtype !== undefined && address.socialtype !== null ? String(address.socialtype) : "0",
      socialaccount: displayText(address.socialaccount),
      postcode: displayText(address.postcode),
      prefecture: displayText(address.prefecture),
      city: displayText(address.city),
      town: displayText(address.town),
      address: displayText(address.address),
      building: displayText(address.building),
      roomnumber: displayText(address.roomnumber),
      state: address.state,
    });
    setEditingAddress(address);
    setVisible(true);
    setDef(address.state === 1);
  };

  const reqPost = (value: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (!value || value.length <= 3) return;
      void selectPostcodeByParam({
        page: 1,
        rows: 100,
        condition: { postcode: value },
        sort: { prop: "", order: "" },
      }).then((val) => {
        if (val.data.success) {
          const list = val.data.results ?? [];
          setOption(list);
          if (list.length > 0) {
            form.setFieldsValue({
              prefecture: list[0].prefecture,
              city: list[0].city,
              town: list[0].town,
            });
          } else {
            form.setFieldsValue({ prefecture: "", city: "", town: "" });
            message.warning("邮政编码查询失败，请检查邮政编码是否正确");
          }
        } else {
          form.setFieldsValue({ prefecture: "", city: "", town: "" });
          message.warning("邮政编码查询失败，请检查邮政编码是否正确");
        }
      });
    }, 500);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <img src={backW} alt="" onClick={() => window.history.back()} />
        <p>我的收货地址</p>
      </div>
      <div className={styles.body}>
        <Row gutter={[16, 16]}>
          {addresses.map((address) => (
            <Col key={String(address.id)} span={24}>
              <AddressCard
                address={address}
                onEdit={() => editAddress(address)}
                onDelete={() => deleteAddress(address.id)}
              />
            </Col>
          ))}
        </Row>
      </div>
      <Modal
        title="编辑地址"
        open={visible}
        onOk={() => void handleAddAddress()}
        confirmLoading={saving}
        onCancel={() => {
          setVisible(false);
          form.resetFields();
        }}
        maskClosable={false}
        destroyOnClose={false}
      >
        <Form form={form} layout="vertical" initialValues={{ socialtype: "0" }}>
          <Form.Item label="收件人" name="receive" rules={[{ required: true, message: "请输入收件人姓名！" }]}>
            <Input />
          </Form.Item>
          <Form.Item label="邮政编码" name="postcode" rules={[{ required: true, message: "请输入邮政编码！" }]}>
            <Input onBlur={(e) => reqPost(e.target.value)} />
          </Form.Item>
          <Form.Item label="辖区" name="prefecture" rules={[{ required: true, message: "请选择辖区！" }]}>
            <Select
              placeholder="请选择辖区"
              options={option.map((op) => ({ value: op.prefecture, label: op.prefecture }))}
            />
          </Form.Item>
          <Form.Item label="市区" name="city" rules={[{ required: true, message: "请选择市区！" }]}>
            <Select placeholder="请选择市区" options={option.map((op) => ({ value: op.city, label: op.city }))} />
          </Form.Item>
          <Form.Item label="町村" name="town" rules={[{ required: true, message: "请选择町村！" }]}>
            <Select placeholder="请选择町村" options={option.map((op) => ({ value: op.town, label: op.town }))} />
          </Form.Item>
          <Form.Item
            label="丁目・番地・号（半角数字)"
            name="address"
            rules={[{ required: true, message: "请输入「丁目・番地・号（半角数字)」！" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="房间号码" name="roomnumber">
            <Input />
          </Form.Item>
          <Form.Item label="公寓名称或公司名称" name="building">
            <Input />
          </Form.Item>
          <Form.Item
            label="手机号码"
            name="phone"
            rules={[{ pattern: /^0[789]0\d{8}$/, message: "请输入有效的手机号码！" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="社交APP" name="socialtype">
            <Select
              placeholder="请选择社交APP"
              options={socialType.map((op) => ({ value: String(op.value), label: op.display }))}
            />
          </Form.Item>
          <Form.Item label="社交账号" name="socialaccount">
            <Input />
          </Form.Item>
          <Form.Item label="是否设置为默认地址" name="state">
            <Checkbox checked={def} onChange={() => setDef((prev) => !prev)} />
          </Form.Item>
        </Form>
      </Modal>
      <div className={styles.addAddress}>
        <Button type="primary" icon={<PlusOutlined />} onClick={addAddress}>
          添加新地址
        </Button>
      </div>
    </div>
  );
};

export default AddressAllPage;
