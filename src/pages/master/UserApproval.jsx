import { useState, useEffect } from "react";
import { userAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Master.css";

const ROLES = [
  { value: "COMPANY_USER", label: "업체 사용자" },
  { value: "HUB_MANAGER", label: "허브 관리자" },
  { value: "HUB_DRIVER", label: "허브 배송 담당자" },
  { value: "LAST_MILE_DRIVER", label: "최종 배송 담당자" },
];

export default function UserApproval() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("COMPANY_USER");
  const [rejectReason, setRejectReason] = useState("");
  const [isReject, setIsReject] = useState(false);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      const res = await userAPI.getSignupRequests({ page: 0, size: 100 });
      setRequests(res.data?.content || []);
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const openApproveModal = (user) => {
    setSelectedUser(user);
    setSelectedRole("COMPANY_USER");
    setIsReject(false);
    setShowModal(true);
  };

  const openRejectModal = (user) => {
    setSelectedUser(user);
    setRejectReason("");
    setIsReject(true);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  const handleApprove = async () => {
    try {
      await userAPI.approveSignup(selectedUser.userId, { role: selectedRole });
      closeModal();
      loadRequests();
      alert("승인되었습니다.");
    } catch (err) {
      alert(err.response?.data?.message || "승인에 실패했습니다.");
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      alert("거절 사유를 입력해주세요.");
      return;
    }

    try {
      await userAPI.rejectSignup(selectedUser.userId, { reason: rejectReason });
      closeModal();
      loadRequests();
      alert("거절되었습니다.");
    } catch (err) {
      alert(err.response?.data?.message || "거절에 실패했습니다.");
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>가입 승인 관리</h1>
        <span className="count-badge">{requests.length}건 대기</span>
      </div>

      {requests.length === 0 ? (
        <div className="empty-state">
          <p>대기 중인 가입 요청이 없습니다.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>사용자명</th>
                <th>이름</th>
                <th>이메일</th>
                <th>소속 허브</th>
                <th>신청일</th>
                <th>상태</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((req) => (
                <tr key={req.userId}>
                  <td>{req.username}</td>
                  <td>{req.name}</td>
                  <td>{req.email}</td>
                  <td>{req.hubId || "-"}</td>
                  <td>{new Date(req.createdAt).toLocaleDateString()}</td>
                  <td>
                    <StatusBadge status={req.signupStatus} />
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        onClick={() => openApproveModal(req)}
                        className="approve-btn"
                      >
                        승인
                      </button>
                      <button
                        onClick={() => openRejectModal(req)}
                        className="reject-btn"
                      >
                        거절
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{isReject ? "가입 거절" : "가입 승인"}</h2>

            <div className="user-info-card">
              <p>
                <strong>사용자명:</strong> {selectedUser.username}
              </p>
              <p>
                <strong>이름:</strong> {selectedUser.name}
              </p>
              <p>
                <strong>이메일:</strong> {selectedUser.email}
              </p>
            </div>

            {isReject ? (
              <>
                <div className="form-group">
                  <label>거절 사유 *</label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="거절 사유를 입력해주세요"
                    rows={3}
                  />
                </div>
                <div className="modal-actions">
                  <button onClick={closeModal} className="cancel-btn">
                    취소
                  </button>
                  <button onClick={handleReject} className="reject-btn">
                    거절
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>부여할 역할 *</label>
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                  >
                    {ROLES.map((role) => (
                      <option key={role.value} value={role.value}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="modal-actions">
                  <button onClick={closeModal} className="cancel-btn">
                    취소
                  </button>
                  <button onClick={handleApprove} className="primary-btn">
                    승인
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
