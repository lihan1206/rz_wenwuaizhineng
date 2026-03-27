import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Card, Form, Input, Typography, message } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { http } from "../lib/http";
import { saveAdminSession } from "../lib/session";
import { loginSchema, pickError } from "../lib/validators";

const { Title } = Typography;

export function AdminLoginPage() {
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [form] = Form.useForm();

  const submitLogin = async () => {
    try {
      const raw = await form.validateFields();
      const payload = loginSchema.parse(raw);
      setSubmitting(true);
      const { data } = await http.post("/auth/login", payload);
      saveAdminSession(data);
      message.success("登录成功");
      navigate(location.state?.from || "/admin", { replace: true });
      setSubmitting(false);
    } catch (err) {
      setSubmitting(false);
      if (err?.issues) {
        message.warning(pickError(err));
      }
    }
  };

  return (
    <div className="login-page">
      <Card className="login-card">
        <Title level={2} className="login-title">
          文物AI智能交互系统
        </Title>
        <Form form={form} layout="vertical">
          <Form.Item name="username" label="账号" rules={[{ required: true, message: "请输入账号" }]}>
            <Input prefix={<UserOutlined />} placeholder="请输入管理员账号" size="large" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: "请输入密码" }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="请输入密码" size="large" />
          </Form.Item>
          <Button type="primary" block size="large" loading={submitting} onClick={submitLogin}>
            登录后台
          </Button>
        </Form>
      </Card>
    </div>
  );
}
