import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AuthProvider from "./hooks/AuthProvider";
import ProtectedRoute from "./routes/ProtectedRoute";
import Layout from "./components/common/Layout";

// Auth Pages
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

// Master Pages
import MasterDashboard from "./pages/master/Dashboard";
import HubManagement from "./pages/master/HubManagement";
import UserApproval from "./pages/master/UserApproval";
import OrderMonitor from "./pages/master/OrderMonitor";

// Hub Manager Pages
import HubManagerDashboard from "./pages/hub-manager/Dashboard";
import DeliveryManagement from "./pages/hub-manager/DeliveryManagement";
import InventoryManagement from "./pages/hub-manager/InventoryManagement";

// Company User Pages
import CompanyUserDashboard from "./pages/company-user/Dashboard";
import ProductManagement from "./pages/company-user/ProductManagement";
import OrderList from "./pages/company-user/OrderList";
import OrderCreate from "./pages/company-user/OrderCreate";
import OrderDetail from "./pages/company-user/OrderDetail";

// Driver Pages
import DriverDashboard from "./pages/driver/Dashboard";
import HubDeliveryList from "./pages/driver/HubDeliveryList";
import HubDeliveryDetail from "./pages/driver/HubDeliveryDetail";
import LastMileDeliveryList from "./pages/driver/LastMileDeliveryList";
import LastMileDeliveryDetail from "./pages/driver/LastMileDeliveryDetail";

function Unauthorized() {
  return (
    <div style={{ padding: "48px", textAlign: "center" }}>
      <h1>접근 권한이 없습니다</h1>
      <p>이 페이지에 접근할 수 없습니다.</p>
      <a href="/">홈으로 돌아가기</a>
    </div>
  );
}

function HomeRedirect() {
  const role = localStorage.getItem("userRoles") || "MASTER";

  switch (role) {
    case "MASTER":
      return <Navigate to="/master/dashboard" replace />;
    case "HUB_MANAGER":
      return <Navigate to="/hub/dashboard" replace />;
    case "HUB_DRIVER":
    case "LAST_MILE_DRIVER":
      return <Navigate to="/driver/dashboard" replace />;
    case "COMPANY_USER":
      return <Navigate to="/company/dashboard" replace />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Home Redirect */}
          <Route path="/" element={<HomeRedirect />} />

          {/* Master Routes */}
          <Route
            path="/master"
            element={
              <ProtectedRoute allowedRoles={["MASTER"]}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<MasterDashboard />} />
            <Route path="hubs" element={<HubManagement />} />
            <Route path="users" element={<UserApproval />} />
            <Route path="approvals" element={<UserApproval />} />
            <Route path="orders" element={<OrderMonitor />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Hub Manager Routes */}
          <Route
            path="/hub"
            element={
              <ProtectedRoute allowedRoles={["HUB_MANAGER", "MASTER"]}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<HubManagerDashboard />} />
            <Route path="deliveries" element={<DeliveryManagement />} />
            <Route path="inventory" element={<InventoryManagement />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Company User Routes */}
          <Route
            path="/company"
            element={
              <ProtectedRoute allowedRoles={["COMPANY_USER", "MASTER"]}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<CompanyUserDashboard />} />
            <Route path="products" element={<ProductManagement />} />
            <Route path="orders" element={<OrderList />} />
            <Route path="orders/new" element={<OrderCreate />} />
            <Route path="orders/:orderId" element={<OrderDetail />} />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* Driver Routes */}
          <Route
            path="/driver"
            element={
              <ProtectedRoute
                allowedRoles={["HUB_DRIVER", "LAST_MILE_DRIVER", "MASTER"]}
              >
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<DriverDashboard />} />
            <Route path="hub-deliveries" element={<HubDeliveryList />} />
            <Route
              path="hub-deliveries/:deliveryId"
              element={<HubDeliveryDetail />}
            />
            <Route
              path="lastmile-deliveries"
              element={<LastMileDeliveryList />}
            />
            <Route
              path="lastmile-deliveries/:deliveryId"
              element={<LastMileDeliveryDetail />}
            />
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
