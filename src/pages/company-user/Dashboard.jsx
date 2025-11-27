import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { productAPI, orderAPI } from "../../api/endpoints";
import "./CompanyUser.css";

export default function CompanyUserDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, ordersRes] = await Promise.allSettled([
        productAPI.getMyProducts({ page: 0, size: 1 }),
        orderAPI.getMyOrders({ page: 0, size: 5 }),
      ]);

      if (productsRes.status === "fulfilled") {
        setStats((prev) => ({
          ...prev,
          totalProducts: productsRes.value.data?.pageInfo?.totalElements || 0,
        }));
      }

      if (ordersRes.status === "fulfilled") {
        const orders = ordersRes.value.data?.content || [];
        setRecentOrders(orders);
        setStats((prev) => ({
          ...prev,
          totalOrders: ordersRes.value.data?.pageInfo?.totalElements || 0,
          pendingOrders: orders.filter((o) => o.status === "PENDING").length,
          deliveredOrders: orders.filter((o) => o.status === "DELIVERED")
            .length,
        }));
      }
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
      <h1>업체 대시보드</h1>
      <p className="welcome-text">안녕하세요, {user?.name}님</p>

      <div className="stats-grid">
        <Link to="/company/products" className="stat-card">
          <div className="stat-value">{stats.totalProducts}</div>
          <div className="stat-label">등록 상품</div>
        </Link>

        <Link to="/company/orders" className="stat-card">
          <div className="stat-value">{stats.totalOrders}</div>
          <div className="stat-label">전체 주문</div>
        </Link>

        <Link to="/company/orders?status=PENDING" className="stat-card warning">
          <div className="stat-value">{stats.pendingOrders}</div>
          <div className="stat-label">처리 대기</div>
        </Link>

        <Link
          to="/company/orders?status=DELIVERED"
          className="stat-card success"
        >
          <div className="stat-value">{stats.deliveredOrders}</div>
          <div className="stat-label">배송 완료</div>
        </Link>
      </div>

      <div className="quick-actions">
        <h2>빠른 작업</h2>
        <div className="action-buttons">
          <Link to="/company/products" className="action-btn">
            상품 관리
          </Link>
          <Link to="/company/orders/new" className="action-btn primary">
            새 주문
          </Link>
          <Link to="/company/orders" className="action-btn">
            주문 내역
          </Link>
        </div>
      </div>

      {recentOrders.length > 0 && (
        <div className="recent-orders">
          <h2>최근 주문</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>주문번호</th>
                <th>상태</th>
                <th>금액</th>
                <th>주문일</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.orderId}>
                  <td>
                    <Link to={`/company/orders/${order.orderId}`}>
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td>{order.status}</td>
                  <td>{order.totalAmount?.toLocaleString()}원</td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
