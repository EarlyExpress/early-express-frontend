import { useState, useEffect } from "react";
import { hubAPI } from "../../api/endpoints";
import StatusBadge from "../../components/common/StatusBadge";
import "./Master.css";

export default function HubManagement() {
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingHub, setEditingHub] = useState(null);
  const [formData, setFormData] = useState({
    hubName: "",
    address: "",
    centralHubId: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    loadHubs();
  }, []);

  const loadHubs = async () => {
    try {
      const res = await hubAPI.getHubs();
      setHubs(res.data || []);
    } catch {
      setError("허브 목록을 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingHub(null);
    setFormData({ hubName: "", address: "", centralHubId: "" });
    setShowModal(true);
  };

  const openEditModal = (hub) => {
    setEditingHub(hub);
    setFormData({
      hubName: hub.hubName,
      address: hub.address,
      centralHubId: hub.centralHubId || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingHub(null);
    setError("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (editingHub) {
        await hubAPI.updateHub(editingHub.hubId, formData);
      } else {
        await hubAPI.createHub(formData);
      }
      closeModal();
      loadHubs();
    } catch (err) {
      setError(err.response?.data?.message || "저장에 실패했습니다.");
    }
  };

  const handleDelete = async (hubId) => {
    if (!confirm("정말 이 허브를 삭제하시겠습니까?")) return;

    try {
      await hubAPI.deleteHub(hubId);
      loadHubs();
    } catch (err) {
      alert(err.response?.data?.message || "삭제에 실패했습니다.");
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>허브 관리</h1>
        <button onClick={openCreateModal} className="primary-btn">
          + 새 허브 추가
        </button>
      </div>

      {hubs.length === 0 ? (
        <div className="empty-state">
          <p>등록된 허브가 없습니다.</p>
          <button onClick={openCreateModal} className="primary-btn">
            첫 허브 추가하기
          </button>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>허브명</th>
                <th>주소</th>
                <th>중앙 허브</th>
                <th>위치</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              {hubs.map((hub) => (
                <tr key={hub.hubId}>
                  <td>{hub.hubId}</td>
                  <td>{hub.hubName}</td>
                  <td>{hub.address}</td>
                  <td>
                    {hub.centralHubId ? (
                      hubs.find((h) => h.hubId === hub.centralHubId)?.hubName ||
                      hub.centralHubId
                    ) : (
                      <StatusBadge status="중앙허브" />
                    )}
                  </td>
                  <td>
                    {hub.latitude && hub.longitude
                      ? `${hub.latitude.toFixed(4)}, ${hub.longitude.toFixed(
                          4
                        )}`
                      : "-"}
                  </td>
                  <td>
                    <div className="action-btns">
                      <button
                        onClick={() => openEditModal(hub)}
                        className="edit-btn"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => handleDelete(hub.hubId)}
                        className="delete-btn"
                      >
                        삭제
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
            <h2>{editingHub ? "허브 수정" : "새 허브 추가"}</h2>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>허브명 *</label>
                <input
                  type="text"
                  name="hubName"
                  value={formData.hubName}
                  onChange={handleChange}
                  placeholder="예: 서울 허브"
                  required
                />
              </div>

              <div className="form-group">
                <label>주소 *</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="예: 서울시 송파구..."
                  required
                />
              </div>

              <div className="form-group">
                <label>중앙 허브</label>
                <select
                  name="centralHubId"
                  value={formData.centralHubId}
                  onChange={handleChange}
                >
                  <option value="">없음 (이 허브가 중앙 허브)</option>
                  {hubs
                    .filter((h) => !editingHub || h.hubId !== editingHub.hubId)
                    .map((hub) => (
                      <option key={hub.hubId} value={hub.hubId}>
                        {hub.hubName}
                      </option>
                    ))}
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cancel-btn"
                >
                  취소
                </button>
                <button type="submit" className="primary-btn">
                  {editingHub ? "수정" : "추가"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
