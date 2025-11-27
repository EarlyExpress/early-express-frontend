import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { hubAPI, userAPI, orderAPI } from "../../api/endpoints";
import "./Master.css";

export default function MasterDashboard() {
  const [stats, setStats] = useState({
    totalHubs: 0,
    totalUsers: 0,
    pendingApprovals: 0,
    totalOrders: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [hubsRes, usersRes, approvalsRes, ordersRes] =
        await Promise.allSettled([
          hubAPI.getHubs(),
          userAPI.getUsers({ page: 0, size: 1 }),
          userAPI.getSignupRequests({ page: 0, size: 1 }),
          orderAPI.getAllOrders({ page: 0, size: 1 }),
        ]);

      setStats({
        totalHubs:
          hubsRes.status === "fulfilled" ? hubsRes.value.data?.length || 0 : 0,
        totalUsers:
          usersRes.status === "fulfilled"
            ? usersRes.value.data?.pageInfo?.totalElements || 0
            : 0,
        pendingApprovals:
          approvalsRes.status === "fulfilled"
            ? approvalsRes.value.data?.pageInfo?.totalElements || 0
            : 0,
        totalOrders:
          ordersRes.status === "fulfilled"
            ? ordersRes.value.data?.pageInfo?.totalElements || 0
            : 0,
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
      <h1>마스터 관리자 대시보드</h1>

      <div className="stats-grid">
        <Link to="/master/hubs" className="stat-card">
          <div className="stat-value">{stats.totalHubs}</div>
          <div className="stat-label">전체 허브</div>
        </Link>

        <Link to="/master/users" className="stat-card">
          <div className="stat-value">{stats.totalUsers}</div>
          <div className="stat-label">전체 사용자</div>
        </Link>

        <Link to="/master/approvals" className="stat-card warning">
          <div className="stat-value">{stats.pendingApprovals}</div>
          <div className="stat-label">승인 대기</div>
        </Link>

        <Link to="/master/orders" className="stat-card">
          <div className="stat-value">{stats.totalOrders}</div>
          <div className="stat-label">전체 주문</div>
        </Link>
      </div>

      <div className="quick-actions">
        <h2>빠른 작업</h2>
        <div className="action-buttons">
          <Link to="/master/hubs" className="action-btn">
            허브 관리
          </Link>
          <Link to="/master/approvals" className="action-btn">
            가입 승인
          </Link>
          <Link to="/master/orders" className="action-btn">
            주문 모니터링
          </Link>
        </div>
      </div>
    </div>
  );
}
