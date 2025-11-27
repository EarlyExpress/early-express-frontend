import { useState, useEffect } from "react";
import { orderAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Master.css";

export default function OrderMonitor() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: "",
    page: 0,
    size: 20,
  });
  const [pageInfo, setPageInfo] = useState(null);

  useEffect(() => {
    loadOrders();
  }, [filter]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAllOrders(filter);
      setOrders(res.data?.content || []);
      setPageInfo(res.data?.pageInfo || null);
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const handleStatusFilter = (status) => {
    setFilter((prev) => ({ ...prev, status, page: 0 }));
  };

  const handlePageChange = (newPage) => {
    setFilter((prev) => ({ ...prev, page: newPage }));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>주문 모니터링</h1>
      </div>

      <div className="filter-bar">
        <button
          className={`filter-btn ${filter.status === "" ? "active" : ""}`}
          onClick={() => handleStatusFilter("")}
        >
          전체
        </button>
        <button
          className={`filter-btn ${
            filter.status === "PENDING" ? "active" : ""
          }`}
          onClick={() => handleStatusFilter("PENDING")}
        >
          대기
        </button>
        <button
          className={`filter-btn ${
            filter.status === "CONFIRMED" ? "active" : ""
          }`}
          onClick={() => handleStatusFilter("CONFIRMED")}
        >
          확정
        </button>
        <button
          className={`filter-btn ${
            filter.status === "SHIPPED" ? "active" : ""
          }`}
          onClick={() => handleStatusFilter("SHIPPED")}
        >
          배송중
        </button>
        <button
          className={`filter-btn ${
            filter.status === "DELIVERED" ? "active" : ""
          }`}
          onClick={() => handleStatusFilter("DELIVERED")}
        >
          완료
        </button>
        <button
          className={`filter-btn ${
            filter.status === "CANCELLED" ? "active" : ""
          }`}
          onClick={() => handleStatusFilter("CANCELLED")}
        >
          취소
        </button>
      </div>

      {loading ? (
        <div className="loading">로딩 중...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <p>조회된 주문이 없습니다.</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>주문번호</th>
                  <th>공급업체</th>
                  <th>수령업체</th>
                  <th>금액</th>
                  <th>상태</th>
                  <th>주문일</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td>{order.orderNumber}</td>
                    <td>{order.supplierCompanyId}</td>
                    <td>{order.receiverCompanyId}</td>
                    <td>{order.totalAmount?.toLocaleString()}원</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pageInfo && pageInfo.totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={filter.page === 0}
                onClick={() => handlePageChange(filter.page - 1)}
              >
                이전
              </button>
              <span>
                {filter.page + 1} / {pageInfo.totalPages}
              </span>
              <button
                disabled={filter.page >= pageInfo.totalPages - 1}
                onClick={() => handlePageChange(filter.page + 1)}
              >
                다음
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
