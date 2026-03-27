import axios from "axios";
import { message } from "antd";
import { clearAdminSession, readAdminSession } from "./session";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export const http = axios.create({
  baseURL,
  timeout: 12000
});

http.interceptors.request.use((config) => {
  const session = readAdminSession();
  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const tip = error.response?.data?.message || "请求失败，请稍后再试";
    if (error.response?.status === 401) {
      clearAdminSession();
      if (window.location.pathname.startsWith("/admin")) {
        window.location.href = "/admin/login";
      }
    }
    message.error(tip);
    return Promise.reject(error);
  }
);
