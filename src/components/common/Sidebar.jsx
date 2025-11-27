import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import "./Sidebar.css";

const menuConfig = {
  master: {
    title: "마스터 관리자",
    menus: [
      { path: "/master/dashboard", label: "대시보드" },
      { path: "/master/hubs", label: "허브 관리" },
      { path: "/master/approvals", label: "가입 승인" },
      { path: "/master/orders", label: "주문 모니터링" },
    ],
  },
  hub: {
    title: "허브 관리자",
    menus: [
      { path: "/hub/dashboard", label: "대시보드" },
      { path: "/hub/deliveries", label: "배송 관리" },
      { path: "/hub/inventory", label: "재고 관리" },
    ],
  },
  company: {
    title: "업체 사용자",
    menus: [
      { path: "/company/dashboard", label: "대시보드" },
      { path: "/company/products", label: "상품 관리" },
      { path: "/company/orders", label: "주문 관리" },
      { path: "/company/orders/new", label: "새 주문" },
    ],
  },
  driver: {
    title: "배송 담당자",
    menus: [
      { path: "/driver/dashboard", label: "대시보드" },
      { path: "/driver/hub-deliveries", label: "허브 배송" },
      { path: "/driver/lastmile-deliveries", label: "최종 배송" },
    ],
  },
};

// 다른 섹션으로 이동할 수 있는 퀵 링크
const quickLinks = [
  { path: "/master/dashboard", label: "마스터", section: "master" },
  { path: "/hub/dashboard", label: "허브 관리", section: "hub" },
  { path: "/company/dashboard", label: "업체", section: "company" },
  { path: "/driver/dashboard", label: "배송", section: "driver" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // 현재 URL에서 섹션 파싱 (/master, /hub, /company, /driver)
  const currentSection = location.pathname.split("/")[1] || "master";
  const config = menuConfig[currentSection] || menuConfig.master;

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>Early Express</h2>
        <span className="section-badge">{config.title}</span>
      </div>

      {/* 섹션 전환 탭 */}
      <div className="section-tabs">
        {quickLinks.map((link) => (
          <NavLink
            key={link.section}
            to={link.path}
            className={`section-tab ${
              currentSection === link.section ? "active" : ""
            }`}
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      {/* 현재 섹션 메뉴 */}
      <nav className="sidebar-nav">
        {config.menus.map((menu) => (
          <NavLink
            key={menu.path}
            to={menu.path}
            className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
          >
            {menu.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <span>{user?.name || user?.username || "Guest"}</span>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          로그아웃
        </button>
      </div>
    </aside>
  );
}
