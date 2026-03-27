import { Card, Skeleton } from "antd";

export function LoadingBlock({ amount = 3 }) {
  return (
    <div className="card-grid">
      {Array.from({ length: amount }).map((_, idx) => (
        <Card key={idx} className="soft-card">
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      ))}
    </div>
  );
}
