import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { orderAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./CompanyUser.css";

export default function OrderList() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: "",
    page: 0,
    size: 10,
  });
  const [pageInfo, setPageInfo] = useState(null);

  useEffect(() => {
    loadOrders();
  }, [filter]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getMyOrders(filter);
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
        <h1>주문 관리</h1>
        <Link to="/company/orders/new" className="primary-btn">
          + 새 주문
        </Link>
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
      </div>

      {loading ? (
        <div className="loading">로딩 중...</div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <p>주문 내역이 없습니다.</p>
          <Link to="/company/orders/new" className="primary-btn">
            첫 주문 하기
          </Link>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>주문번호</th>
                  <th>상품</th>
                  <th>수량</th>
                  <th>금액</th>
                  <th>상태</th>
                  <th>주문일</th>
                  <th>상세</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td>{order.orderNumber}</td>
                    <td>{order.productName || order.productId}</td>
                    <td>{order.quantity}</td>
                    <td>{order.totalAmount?.toLocaleString()}원</td>
                    <td>
                      <StatusBadge status={order.status} />
                    </td>
                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link
                        to={`/company/orders/${order.orderId}`}
                        className="detail-link"
                      >
                        상세보기
                      </Link>
                    </td>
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
