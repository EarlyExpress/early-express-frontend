import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { hubDeliveryAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Driver.css";

export default function LastMileDeliveryDetail() {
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

  const handleStartDelivery = async () => {
    if (!confirm("배송을 시작하시겠습니까?")) return;

    setProcessing(true);
    try {
      await hubDeliveryAPI.departSegment(deliveryId, 0);
      alert("배송이 시작되었습니다.");
      loadDelivery();
    } catch (err) {
      alert(err.response?.data?.message || "배송 시작에 실패했습니다.");
    } finally {
      setProcessing(false);
    }
  };

  const handleCompleteDelivery = async () => {
    if (!confirm("배송을 완료 처리하시겠습니까?")) return;

    setProcessing(true);
    try {
      await hubDeliveryAPI.arriveSegment(deliveryId, 0);
      alert("배송이 완료되었습니다.");
      loadDelivery();
    } catch (err) {
      alert(err.response?.data?.message || "배송 완료에 실패했습니다.");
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
            onClick={() => navigate("/driver/lastmile-deliveries")}
            className="primary-btn"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const canStart =
    delivery.status === "WAITING" || delivery.status === "CREATED";
  const canComplete =
    delivery.status === "IN_TRANSIT" || delivery.status === "IN_PROGRESS";
  const isCompleted =
    delivery.status === "COMPLETED" || delivery.status === "DELIVERED";

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>최종 배송 상세</h1>
        <StatusBadge status={delivery.status} />
      </div>

      <div className="detail-card">
        <h2>배송 정보</h2>
        <div className="detail-row">
          <span className="label">배송 ID</span>
          <span className="value">
            {delivery.deliveryId || delivery.hubDeliveryId}
          </span>
        </div>
        <div className="detail-row">
          <span className="label">주문 ID</span>
          <span className="value">{delivery.orderId}</span>
        </div>
      </div>

      <div className="detail-card">
        <h2>수령인 정보</h2>
        <div className="detail-row">
          <span className="label">수령인</span>
          <span className="value">{delivery.receiverName}</span>
        </div>
        <div className="detail-row">
          <span className="label">연락처</span>
          <span className="value">{delivery.receiverPhone}</span>
        </div>
        <div className="detail-row">
          <span className="label">이메일</span>
          <span className="value">{delivery.receiverEmail || "-"}</span>
        </div>
        <div className="detail-row">
          <span className="label">주소</span>
          <span className="value">{delivery.receiverAddress}</span>
        </div>
        {delivery.receiverPostalCode && (
          <div className="detail-row">
            <span className="label">우편번호</span>
            <span className="value">{delivery.receiverPostalCode}</span>
          </div>
        )}
      </div>

      {delivery.specialInstructions && (
        <div className="detail-card">
          <h2>특별 요청사항</h2>
          <p className="instructions-text">{delivery.specialInstructions}</p>
        </div>
      )}

      <div className="delivery-action-card">
        <h2>배송 처리</h2>

        <div className="action-status">
          {canStart && (
            <>
              <p>배송을 시작할 준비가 되었습니다.</p>
              <button
                onClick={handleStartDelivery}
                className="depart-btn large"
                disabled={processing}
              >
                {processing ? "처리중..." : "🚚 배송 출발"}
              </button>
            </>
          )}

          {canComplete && (
            <>
              <p>배송 중입니다. 고객에게 물품을 전달하셨나요?</p>
              <button
                onClick={handleCompleteDelivery}
                className="arrive-btn large"
                disabled={processing}
              >
                {processing ? "처리중..." : "✅ 배송 완료"}
              </button>
            </>
          )}

          {isCompleted && (
            <div className="completed-state">
              <span className="completed-icon">✅</span>
              <p>배송이 완료되었습니다.</p>
              {delivery.completedAt && (
                <span className="completed-time">
                  완료 시간: {new Date(delivery.completedAt).toLocaleString()}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="detail-actions">
        <button
          onClick={() => navigate("/driver/lastmile-deliveries")}
          className="cancel-btn"
        >
          목록으로
        </button>
      </div>
    </div>
  );
}
