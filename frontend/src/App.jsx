import { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { Button, Result } from "antd";
import { ErrorBoundary } from "./components/error-boundary";
import { readAdminSession } from "./lib/session";

const HomePage = lazy(() => import("./pages/home-page").then((mod) => ({ default: mod.HomePage })));
const DetailPage = lazy(() => import("./pages/detail-page").then((mod) => ({ default: mod.DetailPage })));
const AdminLoginPage = lazy(() =>
  import("./pages/admin-login-page").then((mod) => ({ default: mod.AdminLoginPage }))
);
const AdminDashboard = lazy(() =>
  import("./pages/admin-dashboard").then((mod) => ({ default: mod.AdminDashboard }))
);

function GuardRoute({ children }) {
  const logged = Boolean(readAdminSession()?.token);
  const location = useLocation();

  if (!logged) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

function CrashFallback() {
  const navigate = useNavigate();

  return (
    <div className="crash-wrap">
      <Result
        status="500"
        title="页面发生异常"
        subTitle="系统已拦截错误，你可以返回首页或重新进入后台。"
        extra={[
          <Button key="home" type="primary" onClick={() => navigate("/")}>
            返回首页
          </Button>,
          <Button key="admin" onClick={() => navigate("/admin")}>
            前往后台
          </Button>
        ]}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary fallback={<CrashFallback />}>
        <Suspense fallback={<div className="detail-spin"><Result status="info" title="页面加载中" /></div>}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/artifacts/:id" element={<DetailPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <GuardRoute>
                  <AdminDashboard />
                </GuardRoute>
              }
            />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
