import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Avatar,
  Button,
  Card,
  Col,
  Divider,
  Form,
  Input,
  List,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
  message
} from "antd";
import { HeartOutlined, MessageOutlined, RobotOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { SiteShell } from "../components/site-shell";
import { EmptyPanel } from "../components/empty-panel";
import { http } from "../lib/http";
import { askSchema, commentSchema, pickError } from "../lib/validators";

const { Title, Paragraph, Text } = Typography;

export function DetailPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [recommend, setRecommend] = useState([]);
  const [waiting, setWaiting] = useState(true);
  const [qaLoading, setQaLoading] = useState(false);
  const [qaResult, setQaResult] = useState("");
  const [commenting, setCommenting] = useState(false);
  const [askForm] = Form.useForm();
  const [commentForm] = Form.useForm();

  useEffect(() => {
    async function loadInfo() {
      setWaiting(true);
      const { data } = await http.get(`/artifacts/${id}`);
      setItem(data.item);
      setRecommend(data.recommend);
      setWaiting(false);
    }

    loadInfo().catch(() => setWaiting(false));
  }, [id]);

  const submitQuestion = async () => {
    try {
      const raw = await askForm.validateFields();
      const payload = askSchema.parse(raw);
      setQaLoading(true);
      const { data } = await http.post(`/artifacts/${id}/ask`, payload);
      setQaResult(data.answer);
      setQaLoading(false);
    } catch (err) {
      setQaLoading(false);
      if (err?.issues) {
        message.warning(pickError(err));
      }
    }
  };

  const submitComment = async () => {
    try {
      const raw = await commentForm.validateFields();
      const payload = commentSchema.parse(raw);
      setCommenting(true);
      const { data } = await http.post(`/artifacts/${id}/comments`, payload);
      setItem((prev) => ({
        ...prev,
        comments: data.comments
      }));
      commentForm.resetFields();
      setCommenting(false);
      message.success("评论已发布");
    } catch (err) {
      setCommenting(false);
      if (err?.issues) {
        message.warning(pickError(err));
      }
    }
  };

  const giveLike = async () => {
    const { data } = await http.post(`/artifacts/${id}/like`);
    setItem((prev) => ({
      ...prev,
      likes: data.likes
    }));
    message.success("感谢你的喜欢");
  };

  return (
    <SiteShell>
      {waiting ? (
        <div className="detail-spin">
          <Spin size="large" />
        </div>
      ) : null}
      {!waiting && !item ? <EmptyPanel text="没有找到这件文物" /> : null}
      {!waiting && item ? (
        <section className="detail-wrap">
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={14}>
              <Card className="soft-card detail-main">
                <img src={item.imageUrl} alt={item.title} className="detail-cover" />
                <div className="detail-head">
                  <div>
                    <Title>{item.title}</Title>
                    <Paragraph>{item.intro}</Paragraph>
                  </div>
                  <Space wrap>
                    <Tag color="cyan">{item.era}</Tag>
                    <Tag color="geekblue">{item.material}</Tag>
                    <Tag color="gold">{item.museum}</Tag>
                  </Space>
                </div>
                <div className="info-grid">
                  <div>
                    <span>来源地</span>
                    <strong>{item.sourcePlace}</strong>
                  </div>
                  <div>
                    <span>点赞数</span>
                    <strong>{item.likes}</strong>
                  </div>
                  <div>
                    <span>浏览量</span>
                    <strong>{item.views}</strong>
                  </div>
                </div>
                <Paragraph className="detail-text">{item.detailText}</Paragraph>
                <Space wrap>
                  {item.tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </Space>
                <Divider />
                <Space>
                  <Button type="primary" icon={<HeartOutlined />} onClick={giveLike}>
                    点赞
                  </Button>
                  <Button icon={<MessageOutlined />} href="#comment-box">
                    去评论
                  </Button>
                </Space>
              </Card>
            </Col>

            <Col xs={24} lg={10}>
              <Card className="soft-card">
                <Title level={4}>
                  <RobotOutlined /> 智能问答
                </Title>
                <Paragraph>你可以直接问“这件文物是什么年代的？”、“它的材质是什么？”</Paragraph>
                <Form form={askForm} layout="vertical">
                  <Form.Item name="question" label="输入问题" rules={[{ required: true, message: "请输入问题" }]}>
                    <Input.TextArea rows={4} placeholder="例如：这件文物有什么用途？" />
                  </Form.Item>
                  <Button type="primary" loading={qaLoading} onClick={submitQuestion}>
                    获取回答
                  </Button>
                </Form>
                {qaResult ? <div className="answer-box">{qaResult}</div> : null}
              </Card>

              <Card className="soft-card" id="comment-box">
                <Title level={4}>评论互动</Title>
                <Form form={commentForm} layout="vertical">
                  <Form.Item name="userName" label="昵称" rules={[{ required: true, message: "请输入昵称" }]}>
                    <Input placeholder="请输入你的昵称" />
                  </Form.Item>
                  <Form.Item name="content" label="评论内容" rules={[{ required: true, message: "请输入评论内容" }]}>
                    <Input.TextArea rows={4} placeholder="写下你对这件文物的看法" />
                  </Form.Item>
                  <Button type="primary" loading={commenting} onClick={submitComment}>
                    发布评论
                  </Button>
                </Form>
                <Divider />
                <List
                  locale={{ emptyText: "还没有评论，欢迎留下第一条" }}
                  dataSource={item.comments}
                  renderItem={(comment) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={<Avatar>{comment.userName.slice(0, 1)}</Avatar>}
                        title={
                          <Space>
                            <span>{comment.userName}</span>
                            <Text type="secondary">
                              {dayjs(comment.createdAt).format("YYYY-MM-DD HH:mm")}
                            </Text>
                          </Space>
                        }
                        description={comment.content}
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>

          <section className="recommend-panel">
            <div className="section-head">
              <Title level={3}>相关推荐</Title>
              <Link to="/">返回文物展厅</Link>
            </div>
            {!recommend.length ? <EmptyPanel text="暂无相关推荐" /> : null}
            <div className="card-grid">
              {recommend.map((row) => (
                <Link key={row._id} to={`/artifacts/${row._id}`} className="link-card">
                  <Card className="soft-card mini-card" cover={<img src={row.imageUrl} alt={row.title} className="cover-pic" />}>
                    <Title level={5}>{row.title}</Title>
                    <Paragraph>{row.intro}</Paragraph>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        </section>
      ) : null}
    </SiteShell>
  );
}
