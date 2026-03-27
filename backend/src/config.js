import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(8000),
  MONGO_URI: z.string().min(1, "缺少数据库连接"),
  JWT_SECRET: z.string().min(8, "缺少登录密钥"),
  ADMIN_USERNAME: z.string().min(3).default("admin"),
  ADMIN_PASSWORD: z.string().min(6).default("123456"),
  CORS_ORIGIN: z.string().default("http://localhost:3000")
});

export const appEnv = envSchema.parse(process.env);
