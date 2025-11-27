import { useState, useEffect } from "react";
import { productAPI, hubAPI } from "../../api/endpoints";
import "./CompanyUser.css";

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    hubId: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, hubsRes] = await Promise.allSettled([
        productAPI.getMyProducts({ page: 0, size: 100 }),
        hubAPI.getHubs(),
      ]);

      if (productsRes.status === "fulfilled") {
        setProducts(productsRes.value.data?.content || []);
      }
      if (hubsRes.status === "fulfilled") {
        setHubs(hubsRes.value.data || []);
      }
    } catch {
      // 로드 실패
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({ name: "", description: "", price: "", hubId: "" });
    setError("");
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      hubId: product.hubId || "",
    });
    setError("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const submitData = {
      ...formData,
      price: Number(formData.price),
    };

    try {
      if (editingProduct) {
        await productAPI.updateProduct(editingProduct.productId, submitData);
      } else {
        await productAPI.createProduct(submitData);
      }
      closeModal();
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || "저장에 실패했습니다.");
    }
  };

  const handleDelete = async (productId) => {
    if (!confirm("정말 이 상품을 삭제하시겠습니까?")) return;

    try {
      await productAPI.deleteProduct(productId);
      loadData();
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
        <h1>상품 관리</h1>
        <button onClick={openCreateModal} className="primary-btn">
          + 새 상품 등록
        </button>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <p>등록된 상품이 없습니다.</p>
          <button onClick={openCreateModal} className="primary-btn">
            첫 상품 등록하기
          </button>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <div key={product.productId} className="product-card">
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="description">
                  {product.description || "설명 없음"}
                </p>
                <p className="price">{product.price?.toLocaleString()}원</p>
                <p className="hub">
                  {hubs.find((h) => h.hubId === product.hubId)?.hubName || "-"}
                </p>
              </div>
              <div className="product-actions">
                <button
                  onClick={() => openEditModal(product)}
                  className="edit-btn"
                >
                  수정
                </button>
                <button
                  onClick={() => handleDelete(product.productId)}
                  className="delete-btn"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingProduct ? "상품 수정" : "새 상품 등록"}</h2>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>상품명 *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="예: 유기농 사과"
                  required
                />
              </div>

              <div className="form-group">
                <label>설명</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="상품 설명을 입력하세요"
                  rows={3}
                />
              </div>

              <div className="form-group">
                <label>가격 (원) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="10000"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label>소속 허브 *</label>
                <select
                  name="hubId"
                  value={formData.hubId}
                  onChange={handleChange}
                  required
                >
                  <option value="">허브 선택</option>
                  {hubs.map((hub) => (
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
                  {editingProduct ? "수정" : "등록"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
