import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { hubDeliveryAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Driver.css";

export default function LastMileDeliveryList() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    loadDeliveries();
  }, [filter]);

  const loadDeliveries = async () => {
    setLoading(true);
    try {
      // 실제로는 Last Mile 전용 API 호출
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
        <h1>최종 배송 목록</h1>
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
            <div
              key={delivery.deliveryId || delivery.hubDeliveryId}
              className="delivery-card lastmile"
            >
              <div className="delivery-header">
                <span className="delivery-id">
                  #
                  {(delivery.deliveryId || delivery.hubDeliveryId)?.slice(0, 8)}
                </span>
                <StatusBadge status={delivery.status} />
              </div>

              <div className="delivery-destination">
                <span className="dest-label">배송지</span>
                <span className="dest-address">
                  {delivery.receiverAddress || delivery.destinationAddress}
                </span>
              </div>

              <div className="delivery-info-row">
                <span className="info-label">수령인</span>
                <span className="info-value">{delivery.receiverName}</span>
              </div>

              <div className="delivery-info-row">
                <span className="info-label">연락처</span>
                <span className="info-value">{delivery.receiverPhone}</span>
              </div>

              {delivery.specialInstructions && (
                <div className="delivery-info-row">
                  <span className="info-label">요청사항</span>
                  <span className="info-value">
                    {delivery.specialInstructions}
                  </span>
                </div>
              )}

              <Link
                to={`/driver/lastmile-deliveries/${
                  delivery.deliveryId || delivery.hubDeliveryId
                }`}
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
