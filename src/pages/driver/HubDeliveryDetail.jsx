import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { hubDeliveryAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Driver.css";

export default function HubDeliveryDetail() {
  const { deliveryId } = useParams();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    loadDelivery();
  }, [deliveryId]);

  const loadDelivery = async () => {
    try {
      const res = await hubDeliveryAPI.getDelivery(deliveryId);
      setDelivery(res.data?.data || res.data);
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const handleDepart = async (segmentIndex) => {
    if (!confirm("출발 처리하시겠습니까?")) return;

    setProcessing(true);
    try {
      await hubDeliveryAPI.departSegment(deliveryId, segmentIndex);
      alert("출발 처리되었습니다.");
      loadDelivery();
    } catch (err) {
      alert(err.response?.data?.message || "출발 처리에 실패했습니다.");
    } finally {
      setProcessing(false);
    }
  };

  const handleArrive = async (segmentIndex) => {
    if (!confirm("도착 처리하시겠습니까?")) return;

    setProcessing(true);
    try {
      await hubDeliveryAPI.arriveSegment(deliveryId, segmentIndex);
      alert("도착 처리되었습니다.");
      loadDelivery();
    } catch (err) {
      alert(err.response?.data?.message || "도착 처리에 실패했습니다.");
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  if (!delivery) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <p>배송 정보를 찾을 수 없습니다.</p>
          <button
            onClick={() => navigate("/driver/hub-deliveries")}
            className="primary-btn"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  // 구간 정보 파싱 (routeHubs 기반)
  const segments = delivery.segments || [];
  const routeHubs = delivery.routeHubs || [];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>허브 배송 상세</h1>
        <StatusBadge status={delivery.status} />
      </div>

      <div className="detail-card">
        <h2>배송 정보</h2>
        <div className="detail-row">
          <span className="label">배송 ID</span>
          <span className="value">{delivery.hubDeliveryId}</span>
        </div>
        <div className="detail-row">
          <span className="label">주문 ID</span>
          <span className="value">{delivery.orderId}</span>
        </div>
        <div className="detail-row">
          <span className="label">출발 허브</span>
          <span className="value">
            {delivery.originHubName || delivery.originHubId}
          </span>
        </div>
        <div className="detail-row">
          <span className="label">도착 허브</span>
          <span className="value">
            {delivery.destinationHubName || delivery.destinationHubId}
          </span>
        </div>
        {delivery.departureDeadline && (
          <div className="detail-row">
            <span className="label">출발 시한</span>
            <span className="value">
              {new Date(delivery.departureDeadline).toLocaleString()}
            </span>
          </div>
        )}
        {delivery.estimatedArrivalTime && (
          <div className="detail-row">
            <span className="label">예상 도착</span>
            <span className="value">
              {new Date(delivery.estimatedArrivalTime).toLocaleString()}
            </span>
          </div>
        )}
      </div>

      <div className="detail-card">
        <h2>배송 구간</h2>

        {segments.length > 0 ? (
          <div className="segments-list">
            {segments.map((segment, index) => (
              <div key={index} className={`segment-card ${segment.status}`}>
                <div className="segment-header">
                  <span className="segment-number">구간 {index + 1}</span>
                  <StatusBadge status={segment.status || "WAITING"} />
                </div>

                <div className="segment-route">
                  <span>{segment.fromHubName || segment.fromHubId}</span>
                  <span className="arrow">→</span>
                  <span>{segment.toHubName || segment.toHubId}</span>
                </div>

                {segment.driverName && (
                  <div className="segment-driver">
                    배송자: {segment.driverName}
                  </div>
                )}

                <div className="segment-actions">
                  {segment.status === "WAITING" && (
                    <button
                      onClick={() => handleDepart(index)}
                      className="depart-btn"
                      disabled={processing}
                    >
                      {processing ? "처리중..." : "출발"}
                    </button>
                  )}
                  {segment.status === "IN_TRANSIT" && (
                    <button
                      onClick={() => handleArrive(index)}
                      className="arrive-btn"
                      disabled={processing}
                    >
                      {processing ? "처리중..." : "도착"}
                    </button>
                  )}
                  {segment.status === "COMPLETED" && (
                    <span className="completed-text">완료됨</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : routeHubs.length > 1 ? (
          <div className="segments-list">
            {routeHubs.slice(0, -1).map((hubId, index) => (
              <div key={index} className="segment-card">
                <div className="segment-header">
                  <span className="segment-number">구간 {index + 1}</span>
                  <StatusBadge status="WAITING" />
                </div>

                <div className="segment-route">
                  <span>허브 {hubId}</span>
                  <span className="arrow">→</span>
                  <span>허브 {routeHubs[index + 1]}</span>
                </div>

                <div className="segment-actions">
                  <button
                    onClick={() => handleDepart(index)}
                    className="depart-btn"
                    disabled={processing}
                  >
                    {processing ? "처리중..." : "출발"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="single-segment">
            <div className="segment-route large">
              <span>{delivery.originHubName || delivery.originHubId}</span>
              <span className="arrow">→</span>
              <span>
                {delivery.destinationHubName || delivery.destinationHubId}
              </span>
            </div>

            <div className="segment-actions">
              {delivery.status === "WAITING" ||
              delivery.status === "CREATED" ? (
                <button
                  onClick={() => handleDepart(0)}
                  className="depart-btn large"
                  disabled={processing}
                >
                  {processing ? "처리중..." : "배송 출발"}
                </button>
              ) : delivery.status === "IN_TRANSIT" ||
                delivery.status === "IN_PROGRESS" ? (
                <button
                  onClick={() => handleArrive(0)}
                  className="arrive-btn large"
                  disabled={processing}
                >
                  {processing ? "처리중..." : "배송 도착"}
                </button>
              ) : (
                <span className="completed-text large">배송 완료</span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="detail-actions">
        <button
          onClick={() => navigate("/driver/hub-deliveries")}
          className="cancel-btn"
        >
          목록으로
        </button>
      </div>
    </div>
  );
}
