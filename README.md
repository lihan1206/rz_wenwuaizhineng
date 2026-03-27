# 文物AI智能交互系统

## 🛠 技术栈
- Frontend: React + Vite + Ant Design
- Backend: Node.js + Express + Mongoose
- Database: MongoDB

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 首次启动会自动安装依赖、连接数据库并写入演示文物数据。

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3001
- Backend Swagger: 暂未集成 Swagger，可通过 `http://localhost:8000/api/health` 检查服务
- Database: localhost:27017 (user: root / pass: root)

## 🧪 测试账号
- Admin: admin / 123456
