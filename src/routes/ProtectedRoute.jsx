import { Navigate } from "react-router-dom";
// import { useAuth } from "../hooks/useAuth";

// export default function ProtectedRoute({ children }) {
//   const token = localStorage.getItem("accessToken");

//   if (!token) {
//     return <Navigate to="/login" replace />;
//   }

//   return children;
// }

export default function ProtectedRoute({ children }) {
  // 개발용: 인증 체크 비활성화
  return children;

  // 원래 코드 (나중에 복원)
  // const { isAuthenticated, loading, role } = useAuth();
  //
  // if (loading) {
  //   return <div className="loading">로딩 중...</div>;
  // }
  //
  // if (!isAuthenticated) {
  //   return <Navigate to="/login" replace />;
  // }
  //
  // if (allowedRoles && !allowedRoles.includes(role)) {
  //   return <Navigate to="/unauthorized" replace />;
  // }
  //
  // return children;
}
