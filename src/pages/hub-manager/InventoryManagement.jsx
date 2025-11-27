import { useState, useEffect } from "react";
import { inventoryAPI, hubAPI } from "../../api/endpoints";
import "./HubManager.css";

export default function InventoryManagement() {
  const [stocks, setStocks] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedHubId, setSelectedHubId] = useState("");
  const [showLowStock, setShowLowStock] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedStock, setSelectedStock] = useState(null);
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadHubs();
  }, []);

  useEffect(() => {
    if (selectedHubId) {
      loadStocks();
    }
  }, [selectedHubId, showLowStock]);

  const loadHubs = async () => {
    try {
      const res = await hubAPI.getHubs();
      const hubList = res.data || [];
      setHubs(hubList);
      if (hubList.length > 0) {
        setSelectedHubId(hubList[0].hubId);
      }
    } catch {
      // 로드 실패
    }
  };

  const loadStocks = async () => {
    setLoading(true);
    try {
      const params = {
        hubId: selectedHubId,
        lowStock: showLowStock || undefined,
      };
      const res = await inventoryAPI.getStocks(params);
      setStocks(res.data?.content || res.data || []);
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const openAdjustModal = (stock) => {
    setSelectedStock(stock);
    setAdjustAmount("");
    setAdjustReason("");
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedStock(null);
  };

  const handleAdjust = async () => {
    if (!adjustAmount || isNaN(adjustAmount)) {
      setError("유효한 수량을 입력해주세요.");
      return;
    }

    try {
      await inventoryAPI.adjustStock(selectedStock.productId, {
        hubId: selectedHubId,
        quantity: Number(adjustAmount),
        reason: adjustReason,
      });
      closeModal();
      loadStocks();
      alert("재고가 조정되었습니다.");
    } catch (err) {
      setError(err.response?.data?.message || "재고 조정에 실패했습니다.");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>재고 관리</h1>
      </div>

      <div className="control-bar">
        <div className="hub-selector">
          <label>허브 선택:</label>
          <select
            value={selectedHubId}
            onChange={(e) => setSelectedHubId(e.target.value)}
          >
            {hubs.map((hub) => (
              <option key={hub.hubId} value={hub.hubId}>
                {hub.hubName}
              </option>
            ))}
          </select>
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={showLowStock}
            onChange={(e) => setShowLowStock(e.target.checked)}
          />
          부족 재고만 보기
        </label>
      </div>

      {loading ? (
        <div className="loading">로딩 중...</div>
      ) : !selectedHubId ? (
        <div className="empty-state">
          <p>허브를 선택해주세요.</p>
        </div>
      ) : stocks.length === 0 ? (
        <div className="empty-state">
          <p>재고 정보가 없습니다.</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>상품 ID</th>
                <th>상품명</th>
                <th>현재 재고</th>
                <th>예약 수량</th>
                <th>가용 재고</th>
                <th>상태</th>
                <th>작업</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((stock) => (
                <tr
                  key={stock.productId}
                  className={stock.isLowStock ? "low-stock-row" : ""}
                >
                  <td>{stock.productId?.slice(0, 8)}...</td>
                  <td>{stock.productName || "-"}</td>
                  <td>{stock.totalQuantity?.toLocaleString()}</td>
                  <td>{stock.reservedQuantity?.toLocaleString()}</td>
                  <td>{stock.availableQuantity?.toLocaleString()}</td>
                  <td>
                    {stock.isLowStock ? (
                      <span className="low-stock-badge">부족</span>
                    ) : (
                      <span className="normal-stock-badge">정상</span>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() => openAdjustModal(stock)}
                      className="adjust-btn"
                    >
                      조정
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && selectedStock && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>재고 조정</h2>

            {error && <div className="error-message">{error}</div>}

            <div className="stock-info-card">
              <p>
                <strong>상품:</strong>{" "}
                {selectedStock.productName || selectedStock.productId}
              </p>
              <p>
                <strong>현재 재고:</strong>{" "}
                {selectedStock.totalQuantity?.toLocaleString()}
              </p>
              <p>
                <strong>가용 재고:</strong>{" "}
                {selectedStock.availableQuantity?.toLocaleString()}
              </p>
            </div>

            <div className="form-group">
              <label>조정 수량 *</label>
              <input
                type="number"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
                placeholder="양수: 증가, 음수: 감소"
              />
              <span className="input-hint">
                예: 100 입력 시 재고 증가, -50 입력 시 재고 감소
              </span>
            </div>

            <div className="form-group">
              <label>조정 사유</label>
              <textarea
                value={adjustReason}
                onChange={(e) => setAdjustReason(e.target.value)}
                placeholder="재고 조정 사유를 입력하세요"
                rows={3}
              />
            </div>

            <div className="modal-actions">
              <button onClick={closeModal} className="cancel-btn">
                취소
              </button>
              <button onClick={handleAdjust} className="primary-btn">
                조정
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
