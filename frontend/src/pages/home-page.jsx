import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, Col, Input, Row, Space, Tag, Typography } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import { http } from "../lib/http";
import { SiteShell } from "../components/site-shell";
import { LoadingBlock } from "../components/loading-block";
import { EmptyPanel } from "../components/empty-panel";

const { Title, Paragraph, Text } = Typography;

export function HomePage() {
  const [keyword, setKeyword] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [list, setList] = useState([]);
  const [tags, setTags] = useState([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    async function loadTags() {
      const { data } = await http.get("/artifacts/tags");
      setTags(data.items);
    }

    loadTags().catch(() => undefined);
  }, []);

  useEffect(() => {
    async function loadData() {
      setBusy(true);
      const { data } = await http.get("/artifacts", {
        params: {
          keyword,
          tag: activeTag
        }
      });
      setList(data.items);
      setBusy(false);
    }

    loadData().catch(() => setBusy(false));
  }, [keyword, activeTag]);

  const showTags = useMemo(() => tags.slice(0, 8), [tags]);

  return (
    <SiteShell>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="hero-chip">文博知识检索 · 智能问答 · 馆藏推荐</span>
          <Title>让每一件文物都能被看见，也能被问懂</Title>
          <Paragraph>
            你可以搜索文物、查看年代与材质、阅读评论，并直接向系统提问。
            页面数据均来自真实数据库读写，方便继续扩展与交付。
          </Paragraph>
        </div>
        <div className="hero-side">
          <div className="hero-spot hero-spot-a" />
          <div className="hero-spot hero-spot-b" />
          <div className="hero-stat">
            <strong>{list.length}</strong>
            <span>当前可浏览文物</span>
          </div>
        </div>
      </section>

      <section className="filter-panel">
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={12}>
            <Input
              size="large"
              allowClear
              prefix={<SearchOutlined />}
              placeholder="搜索文物名称、年代、材质、馆藏地"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
          </Col>
          <Col xs={24} md={12}>
            <Space size={[10, 10]} wrap>
              <Tag
                className={!activeTag ? "filter-tag active" : "filter-tag"}
                onClick={() => setActiveTag("")}
              >
                全部
              </Tag>
              {showTags.map((item) => (
                <Tag
                  key={item.tagName}
                  className={activeTag === item.tagName ? "filter-tag active" : "filter-tag"}
                  onClick={() => setActiveTag(item.tagName)}
                >
                  {item.tagName}
                </Tag>
              ))}
            </Space>
          </Col>
        </Row>
      </section>

      <section>
        {busy ? <LoadingBlock amount={4} /> : null}
        {!busy && !list.length ? <EmptyPanel text="没有找到符合条件的文物" /> : null}
        {!busy && list.length ? (
          <div className="card-grid">
            {list.map((item) => (
              <Link key={item._id} to={`/artifacts/${item._id}`} className="link-card">
                <Card
                  hoverable
                  className="artifact-card soft-card"
                  cover={<img src={item.imageUrl} alt={item.title} className="cover-pic" />}
                >
                  <Title level={4}>{item.title}</Title>
                  <Paragraph>{item.intro}</Paragraph>
                  <Space wrap>
                    <Tag color="cyan">{item.era}</Tag>
                    <Tag color="gold">{item.material}</Tag>
                    {item.tags.slice(0, 2).map((tag) => (
                      <Tag key={tag}>{tag}</Tag>
                    ))}
                  </Space>
                  <div className="meta-row">
                    <Text>{item.museum}</Text>
                    <Text>浏览 {item.views}</Text>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : null}
      </section>
    </SiteShell>
  );
}
