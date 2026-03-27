import { useEffect, useState } from "react";
import {
  Button,
  Card,
  Col,
  Drawer,
  Form,
  Input,
  Modal,
  Row,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message
} from "antd";
import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { SiteShell } from "../components/site-shell";
import { http } from "../lib/http";
import { artifactSchema, pickError } from "../lib/validators";

const { Title, Paragraph } = Typography;

const emptyForm = {
  title: "",
  era: "",
  material: "",
  museum: "",
  sourcePlace: "",
  imageUrl: "",
  intro: "",
  detailText: "",
  tagsText: ""
};

export function AdminDashboard() {
  const [overview, setOverview] = useState({
    artifactCount: 0,
    commentCount: 0,
    hotList: []
  });
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  async function loadAll() {
    setBusy(true);
    const [{ data: overviewData }, { data: tableData }] = await Promise.all([
      http.get("/admin/overview"),
      http.get("/admin/artifacts")
    ]);
    setOverview(overviewData);
    setList(tableData.items);
    setBusy(false);
  }

  useEffect(() => {
    loadAll().catch(() => setBusy(false));
  }, []);

  const openCreator = () => {
    setEditing(null);
    form.setFieldsValue(emptyForm);
    setOpen(true);
  };

  const openEditor = (row) => {
    setEditing(row);
    form.setFieldsValue({
      ...row,
      tagsText: row.tags.join("、")
    });
    setOpen(true);
  };

  const submitForm = async () => {
    try {
      const raw = await form.validateFields();
      const passed = artifactSchema.parse(raw);
      const payload = {
        ...passed,
        tags: passed.tagsText
          .split(/[、,，\s]+/)
          .map((item) => item.trim())
          .filter(Boolean)
      };
      delete payload.tagsText;

      setSaving(true);
      if (editing?._id) {
        await http.put(`/admin/artifacts/${editing._id}`, payload);
        message.success("文物信息已更新");
      } else {
        await http.post("/admin/artifacts", payload);
        message.success("文物已新增");
      }
      setSaving(false);
      setOpen(false);
      loadAll().catch(() => undefined);
    } catch (err) {
      setSaving(false);
      if (err?.issues) {
        message.warning(pickError(err));
      }
    }
  };

  const removeRow = (row) => {
    Modal.confirm({
      title: `确认删除“${row.title}”吗？`,
      content: "删除后文物详情、评论与互动数据将一并移除，请谨慎操作。",
      okText: "确认删除",
      cancelText: "先保留",
      okButtonProps: {
        danger: true
      },
      onOk: async () => {
        await http.delete(`/admin/artifacts/${row._id}`);
        message.success("文物已删除");
        loadAll().catch(() => undefined);
      }
    });
  };

  return (
    <SiteShell admin>
      <section className="admin-wrap">
        <div className="section-head">
          <div>
            <Title>后台管理</Title>
            <Paragraph>维护文物资料、查看互动热度，并对展示内容进行增删改。</Paragraph>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreator}>
            新增文物
          </Button>
        </div>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card className="soft-card">
              <Statistic title="文物总数" value={overview.artifactCount} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="soft-card">
              <Statistic title="热门文物" value={overview.hotList.length} />
            </Card>
          </Col>
          <Col xs={24} md={8}>
            <Card className="soft-card">
              <Statistic title="评论统计" value={overview.commentCount} />
            </Card>
          </Col>
        </Row>

        <Card className="soft-card admin-table-card">
          <Table
            rowKey="_id"
            loading={busy}
            dataSource={list}
            pagination={{ pageSize: 6 }}
            scroll={{ x: 900 }}
            columns={[
              {
                title: "文物名称",
                dataIndex: "title",
                width: 180
              },
              {
                title: "年代",
                dataIndex: "era",
                width: 120
              },
              {
                title: "材质",
                dataIndex: "material",
                width: 100
              },
              {
                title: "标签",
                dataIndex: "tags",
                render: (tags) => (
                  <Space wrap>
                    {tags.map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </Space>
                )
              },
              {
                title: "互动",
                render: (_, row) => `点赞 ${row.likes} / 评论 ${row.comments.length}`
              },
              {
                title: "操作",
                width: 160,
                render: (_, row) => (
                  <Space>
                    <Button icon={<EditOutlined />} onClick={() => openEditor(row)}>
                      编辑
                    </Button>
                    <Button danger icon={<DeleteOutlined />} onClick={() => removeRow(row)}>
                      删除
                    </Button>
                  </Space>
                )
              }
            ]}
          />
        </Card>
      </section>

      <Drawer
        title={editing ? "编辑文物" : "新增文物"}
        width={540}
        onClose={() => setOpen(false)}
        open={open}
        destroyOnClose
        extra={
          <Space>
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button type="primary" loading={saving} onClick={submitForm}>
              保存
            </Button>
          </Space>
        }
      >
        <Form form={form} layout="vertical" initialValues={emptyForm}>
          <Form.Item name="title" label="文物名称" rules={[{ required: true, message: "请输入文物名称" }]}>
            <Input placeholder="例如：青铜爵" />
          </Form.Item>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="era" label="年代" rules={[{ required: true, message: "请输入年代" }]}>
                <Input placeholder="例如：商代晚期" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="material" label="材质" rules={[{ required: true, message: "请输入材质" }]}>
                <Input placeholder="例如：青铜" />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={12}>
            <Col span={12}>
              <Form.Item name="museum" label="馆藏地" rules={[{ required: true, message: "请输入馆藏地" }]}>
                <Input placeholder="例如：中国国家博物馆" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="sourcePlace" label="来源地" rules={[{ required: true, message: "请输入来源地" }]}>
                <Input placeholder="例如：河南安阳" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="imageUrl" label="图片地址" rules={[{ required: true, message: "请输入图片地址" }]}>
            <Input placeholder="请输入可访问的图片 URL" />
          </Form.Item>
          <Form.Item name="intro" label="简要介绍" rules={[{ required: true, message: "请输入简要介绍" }]}>
            <Input.TextArea rows={3} placeholder="适合列表卡片展示的简洁介绍" />
          </Form.Item>
          <Form.Item name="detailText" label="详细介绍" rules={[{ required: true, message: "请输入详细介绍" }]}>
            <Input.TextArea rows={6} placeholder="输入更完整的文物背景、用途或价值" />
          </Form.Item>
          <Form.Item name="tagsText" label="标签" rules={[{ required: true, message: "请输入标签" }]}>
            <Input placeholder="使用顿号、逗号或空格分隔，例如：青铜器、酒器、祭祀" />
          </Form.Item>
        </Form>
      </Drawer>
    </SiteShell>
  );
}
