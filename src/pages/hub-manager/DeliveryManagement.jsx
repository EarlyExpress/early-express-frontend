import { useState, useEffect } from "react";
import { hubDeliveryAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./HubManager.css";

export default function DeliveryManagement() {
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [showModal, setShowModal] = useState(false);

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

  const openDetailModal = (delivery) => {
    setSelectedDelivery(delivery);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDelivery(null);
  };

  const getStatusCount = (status) => {
    return deliveries.filter((d) => d.status === status).length;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>배송 관리</h1>
      </div>

      <div className="status-summary">
        <div className="status-card">
          <span className="status-count">{getStatusCount("WAITING")}</span>
          <span className="status-label">대기중</span>
        </div>
        <div className="status-card">
          <span className="status-count">{getStatusCount("IN_PROGRESS")}</span>
          <span className="status-label">진행중</span>
        </div>
        <div className="status-card">
          <span className="status-count">{getStatusCount("COMPLETED")}</span>
          <span className="status-label">완료</span>
        </div>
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
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>배송 ID</th>
                <th>주문번호</th>
                <th>출발 허브</th>
                <th>도착 허브</th>
                <th>상태</th>
                <th>출발 시한</th>
                <th>상세</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((delivery) => (
                <tr key={delivery.hubDeliveryId}>
                  <td>{delivery.hubDeliveryId?.slice(0, 8)}...</td>
                  <td>
                    {delivery.orderNumber || delivery.orderId?.slice(0, 8)}
                  </td>
                  <td>{delivery.originHubName || delivery.originHubId}</td>
                  <td>
                    {delivery.destinationHubName || delivery.destinationHubId}
                  </td>
                  <td>
                    <StatusBadge status={delivery.status} />
                  </td>
                  <td>
                    {delivery.departureDeadline
                      ? new Date(delivery.departureDeadline).toLocaleString()
                      : "-"}
                  </td>
                  <td>
                    <button
                      onClick={() => openDetailModal(delivery)}
                      className="detail-btn"
                    >
                      상세
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedDelivery && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal large" onClick={(e) => e.stopPropagation()}>
            <h2>배송 상세 정보</h2>

            <div className="modal-section">
              <h3>기본 정보</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">배송 ID</span>
                  <span className="value">
                    {selectedDelivery.hubDeliveryId}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">주문 ID</span>
                  <span className="value">{selectedDelivery.orderId}</span>
                </div>
                <div className="info-item">
                  <span className="label">상태</span>
                  <StatusBadge status={selectedDelivery.status} />
                </div>
              </div>
            </div>

            <div className="modal-section">
              <h3>경로 정보</h3>
              <div className="route-display">
                <div className="route-hub">
                  <span className="hub-label">출발</span>
                  <span className="hub-name">
                    {selectedDelivery.originHubName ||
                      selectedDelivery.originHubId}
                  </span>
                </div>
                <div className="route-arrow">→</div>
                <div className="route-hub">
                  <span className="hub-label">도착</span>
                  <span className="hub-name">
                    {selectedDelivery.destinationHubName ||
                      selectedDelivery.destinationHubId}
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-section">
              <h3>시간 정보</h3>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">출발 시한</span>
                  <span className="value">
                    {selectedDelivery.departureDeadline
                      ? new Date(
                          selectedDelivery.departureDeadline
                        ).toLocaleString()
                      : "-"}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">예상 도착</span>
                  <span className="value">
                    {selectedDelivery.estimatedArrivalTime
                      ? new Date(
                          selectedDelivery.estimatedArrivalTime
                        ).toLocaleString()
                      : "-"}
                  </span>
                </div>
              </div>
            </div>

            {selectedDelivery.segments &&
              selectedDelivery.segments.length > 0 && (
                <div className="modal-section">
                  <h3>구간 정보</h3>
                  <div className="segments-table">
                    {selectedDelivery.segments.map((segment, index) => (
                      <div key={index} className="segment-row">
                        <span className="segment-num">#{index + 1}</span>
                        <span className="segment-route">
                          {segment.fromHubName || segment.fromHubId} →{" "}
                          {segment.toHubName || segment.toHubId}
                        </span>
                        <StatusBadge status={segment.status || "WAITING"} />
                        <span className="segment-driver">
                          {segment.driverName || "미배정"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="modal-actions">
              <button onClick={closeModal} className="cancel-btn">
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
