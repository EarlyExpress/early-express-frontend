import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { hubDeliveryAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Driver.css";

export default function HubDeliveryList() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    loadDeliveries();
  }, [filter]);

  const loadDeliveries = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const res = await hubDeliveryAPI.getDeliveries(params);
      setDeliveries(res.data?.content || res.data || []);
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (status) => {
    setFilter(status);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>허브 배송 목록</h1>
      </div>

      <div className="filter-bar">
        <button
          className={`filter-btn ${filter === "" ? "active" : ""}`}
          onClick={() => handleFilterChange("")}
        >
          전체
        </button>
        <button
          className={`filter-btn ${filter === "WAITING" ? "active" : ""}`}
          onClick={() => handleFilterChange("WAITING")}
        >
          대기중
        </button>
        <button
          className={`filter-btn ${filter === "IN_PROGRESS" ? "active" : ""}`}
          onClick={() => handleFilterChange("IN_PROGRESS")}
        >
          진행중
        </button>
        <button
          className={`filter-btn ${filter === "COMPLETED" ? "active" : ""}`}
          onClick={() => handleFilterChange("COMPLETED")}
        >
          완료
        </button>
      </div>

      {loading ? (
        <div className="loading">로딩 중...</div>
      ) : deliveries.length === 0 ? (
        <div className="empty-state">
          <p>배송 목록이 없습니다.</p>
        </div>
      ) : (
        <div className="delivery-list">
          {deliveries.map((delivery) => (
            <div key={delivery.hubDeliveryId} className="delivery-card">
              <div className="delivery-header">
                <span className="delivery-id">
                  #{delivery.hubDeliveryId?.slice(0, 8)}
                </span>
                <StatusBadge status={delivery.status} />
              </div>

              <div className="delivery-route">
                <div className="route-point">
                  <span className="point-label">출발</span>
                  <span className="point-value">
                    {delivery.originHubName || delivery.originHubId}
                  </span>
                </div>
                <div className="route-arrow">→</div>
                <div className="route-point">
                  <span className="point-label">도착</span>
                  <span className="point-value">
                    {delivery.destinationHubName || delivery.destinationHubId}
                  </span>
                </div>
              </div>

              <div className="delivery-info-row">
                <span className="info-label">주문번호</span>
                <span className="info-value">
                  {delivery.orderNumber || delivery.orderId?.slice(0, 8)}
                </span>
              </div>

              {delivery.departureDeadline && (
                <div className="delivery-info-row">
                  <span className="info-label">출발 시한</span>
                  <span className="info-value deadline">
                    {new Date(delivery.departureDeadline).toLocaleString()}
                  </span>
                </div>
              )}

              <Link
                to={`/driver/hub-deliveries/${delivery.hubDeliveryId}`}
                className="delivery-action-btn"
              >
                상세보기 / 배송처리
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
