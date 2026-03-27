import { Empty } from "antd";

export function EmptyPanel({ text }) {
  return (
    <div className="empty-panel">
      <Empty description={text} />
    </div>
  );
}
