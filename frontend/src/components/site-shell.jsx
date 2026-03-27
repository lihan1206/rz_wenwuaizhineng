import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "antd";
import { clearAdminSession, readAdminSession } from "../lib/session";

export function SiteShell({ children, admin = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const session = readAdminSession();

  const signOut = () => {
    clearAdminSession();
    navigate("/admin/login");
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <div>
          <Link to="/" className="brand-mark">
            文物AI智能交互系统
          </Link>
        </div>
        <nav className="topnav">
          <Link className={location.pathname === "/" ? "active" : ""} to="/">
            文物展厅
          </Link>
          <Link className={location.pathname.startsWith("/admin") ? "active" : ""} to="/admin">
            管理后台
          </Link>
          {admin && session ? (
            <Button type="primary" ghost onClick={signOut}>
              退出登录
            </Button>
          ) : null}
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">以可用、真实、可交互的数据服务公众文博体验。</footer>
    </div>
  );
}
