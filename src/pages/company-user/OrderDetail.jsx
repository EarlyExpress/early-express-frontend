import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { orderAPI, trackAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./CompanyUser.css";

export default function OrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const [orderRes, trackRes] = await Promise.allSettled([
        orderAPI.getOrder(orderId),
        trackAPI.getOrderTrack(orderId),
      ]);

      if (orderRes.status === "fulfilled") {
        setOrder(orderRes.value.data?.data || orderRes.value.data);
      }
      if (trackRes.status === "fulfilled") {
        setTracking(trackRes.value.data?.data || trackRes.value.data);
      }
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm("정말 이 주문을 취소하시겠습니까?")) return;

    try {
      await orderAPI.cancelOrder(orderId);
      alert("주문이 취소되었습니다.");
      loadOrder();
    } catch (err) {
      alert(err.response?.data?.message || "주문 취소에 실패했습니다.");
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  if (!order) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <p>주문을 찾을 수 없습니다.</p>
          <button
            onClick={() => navigate("/company/orders")}
            className="primary-btn"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>주문 상세</h1>
        <StatusBadge status={order.status} />
      </div>

      <div className="detail-grid">
        <div className="detail-card">
          <h2>주문 정보</h2>
          <div className="detail-row">
            <span className="label">주문번호</span>
            <span className="value">{order.orderNumber}</span>
          </div>
          <div className="detail-row">
            <span className="label">상품</span>
            <span className="value">
              {order.productName || order.productId}
            </span>
          </div>
          <div className="detail-row">
            <span className="label">수량</span>
            <span className="value">{order.quantity}</span>
          </div>
          <div className="detail-row">
            <span className="label">총액</span>
            <span className="value">
              {order.totalAmount?.toLocaleString()}원
            </span>
          </div>
          <div className="detail-row">
            <span className="label">주문일</span>
            <span className="value">
              {new Date(order.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="detail-card">
          <h2>수령 정보</h2>
          <div className="detail-row">
            <span className="label">수령인</span>
            <span className="value">{order.receiverName}</span>
          </div>
          <div className="detail-row">
            <span className="label">연락처</span>
            <span className="value">{order.receiverPhone}</span>
          </div>
          <div className="detail-row">
            <span className="label">주소</span>
            <span className="value">{order.receiverAddress}</span>
          </div>
          {order.specialInstructions && (
            <div className="detail-row">
              <span className="label">요청사항</span>
              <span className="value">{order.specialInstructions}</span>
            </div>
          )}
        </div>
      </div>

      {tracking && tracking.timeline && (
        <div className="detail-card timeline-card">
          <h2>배송 추적</h2>
          {tracking.estimatedDeliveryTime && (
            <p className="estimated-time">
              예상 도착:{" "}
              {new Date(tracking.estimatedDeliveryTime).toLocaleString()}
            </p>
          )}
          <div className="timeline">
            {tracking.timeline.map((item, index) => (
              <div key={index} className="timeline-item">
                <div className="timeline-dot"></div>
                <div className="timeline-content">
                  <span className="timeline-status">{item.description}</span>
                  <span className="timeline-time">
                    {new Date(item.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="detail-actions">
        <button
          onClick={() => navigate("/company/orders")}
          className="cancel-btn"
        >
          목록으로
        </button>
        {order.status === "PENDING" && (
          <button onClick={handleCancel} className="delete-btn">
            주문 취소
          </button>
        )}
      </div>
    </div>
  );
}
