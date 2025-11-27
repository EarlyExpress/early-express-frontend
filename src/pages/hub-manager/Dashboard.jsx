import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { hubDeliveryAPI, inventoryAPI } from "../../api/endpoints";
import "./HubManager.css";

export default function HubManagerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    pendingDeliveries: 0,
    inProgressDeliveries: 0,
    lowStockItems: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [pendingRes, inProgressRes] = await Promise.allSettled([
        hubDeliveryAPI.getDeliveries({ status: "WAITING" }),
        hubDeliveryAPI.getDeliveries({ status: "IN_PROGRESS" }),
      ]);

      setStats({
        pendingDeliveries:
          pendingRes.status === "fulfilled"
            ? pendingRes.value.data?.length || 0
            : 0,
        inProgressDeliveries:
          inProgressRes.status === "fulfilled"
            ? inProgressRes.value.data?.length || 0
            : 0,
        lowStockItems: 0,
      });
    } catch {
      // 통계 로드 실패
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="dashboard">
      <h1>허브 관리자 대시보드</h1>
      <p className="welcome-text">안녕하세요, {user?.name}님</p>

      <div className="stats-grid">
        <Link to="/hub/deliveries?status=WAITING" className="stat-card warning">
          <div className="stat-value">{stats.pendingDeliveries}</div>
          <div className="stat-label">대기 중 배송</div>
        </Link>

        <Link to="/hub/deliveries?status=IN_PROGRESS" className="stat-card">
          <div className="stat-value">{stats.inProgressDeliveries}</div>
          <div className="stat-label">진행 중 배송</div>
        </Link>

        <Link to="/hub/inventory?lowStock=true" className="stat-card">
          <div className="stat-value">{stats.lowStockItems}</div>
          <div className="stat-label">부족 재고</div>
        </Link>
      </div>

      <div className="quick-actions">
        <h2>빠른 작업</h2>
        <div className="action-buttons">
          <Link to="/hub/deliveries" className="action-btn">
            배송 관리
          </Link>
          <Link to="/hub/inventory" className="action-btn">
            재고 관리
          </Link>
        </div>
      </div>
    </div>
  );
}
