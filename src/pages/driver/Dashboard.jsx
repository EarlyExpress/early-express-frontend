import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

import "./Driver.css";

export default function DriverDashboard() {
  const { user, role } = useAuth();
  const [stats, setStats] = useState({
    assignedDeliveries: 0,
    completedToday: 0,
  });
  const [currentDelivery, setCurrentDelivery] = useState(null);
  const [loading, setLoading] = useState(true);

  const isHubDriver = role === "HUB_DRIVER";
  const isLastMileDriver = role === "LAST_MILE_DRIVER";

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 드라이버 배송 목록 로드
      // 실제 구현 시 드라이버별 배송 API 호출
    } catch {
      // 데이터 로드 실패
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="dashboard">
      <h1>배송 담당자 대시보드</h1>
      <p className="welcome-text">
        안녕하세요, {user?.name}님
        <span className="driver-type">
          {isHubDriver ? "(허브 간 배송)" : "(최종 배송)"}
        </span>
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.assignedDeliveries}</div>
          <div className="stat-label">배정된 배송</div>
        </div>

        <div className="stat-card success">
          <div className="stat-value">{stats.completedToday}</div>
          <div className="stat-label">오늘 완료</div>
        </div>
      </div>

      {currentDelivery ? (
        <div className="current-delivery">
          <h2>현재 진행 중인 배송</h2>
          <div className="delivery-card">
            <div className="delivery-info">
              <span className="label">배송 ID</span>
              <span className="value">{currentDelivery.id}</span>
            </div>
            <div className="delivery-info">
              <span className="label">출발지</span>
              <span className="value">{currentDelivery.origin}</span>
            </div>
            <div className="delivery-info">
              <span className="label">도착지</span>
              <span className="value">{currentDelivery.destination}</span>
            </div>
            <Link
              to={`/driver/delivery/${currentDelivery.id}`}
              className="action-btn"
            >
              배송 상세보기
            </Link>
          </div>
        </div>
      ) : (
        <div className="no-delivery">
          <p>현재 진행 중인 배송이 없습니다.</p>
        </div>
      )}

      <div className="quick-actions">
        <h2>배송 관리</h2>
        <div className="action-buttons">
          {isHubDriver && (
            <Link to="/driver/hub-deliveries" className="action-btn">
              허브 배송 목록
            </Link>
          )}
          {isLastMileDriver && (
            <Link to="/driver/lastmile-deliveries" className="action-btn">
              최종 배송 목록
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
