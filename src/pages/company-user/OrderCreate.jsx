import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { orderAPI, productAPI, hubAPI } from "../../api/endpoints";
import "./CompanyUser.css";

export default function OrderCreate() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    // 업체 정보
    supplierCompanyId: "",
    supplierHubId: "",
    receiverCompanyId: "",
    receiverHubId: "",
    // 상품 정보
    productId: "",
    quantity: 1,
    unitPrice: "",
    // 수령자 정보
    receiverName: "",
    receiverPhone: "",
    receiverEmail: "",
    deliveryAddress: "",
    deliveryAddressDetail: "",
    deliveryPostalCode: "",
    deliveryNote: "",
    // 요청사항
    requestedDeliveryDate: "",
    requestedDeliveryTime: "",
    specialInstructions: "",
    // PG 결제 정보
    pgProvider: "TOSS_PAYMENTS",
    pgPaymentId: "",
  });

  useEffect(() => {
    loadData();
    loadDaumPostcode();
  }, []);

  const loadData = async () => {
    try {
      const [productsRes, hubsRes] = await Promise.allSettled([
        productAPI.getMyProducts({ page: 0, size: 100 }),
        hubAPI.getHubs(),
      ]);

      if (productsRes.status === "fulfilled") {
        setProducts(
          productsRes.value.data?.content || productsRes.value.data || []
        );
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

  // 다음 주소 API 스크립트 로드
  const loadDaumPostcode = () => {
    if (document.getElementById("daum-postcode-script")) return;

    const script = document.createElement("script");
    script.id = "daum-postcode-script";
    script.src =
      "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
    script.async = true;
    document.head.appendChild(script);
  };

  // 다음 주소 검색 팝업 열기
  const openAddressSearch = () => {
    if (!window.daum || !window.daum.Postcode) {
      alert("주소 검색 서비스를 불러오는 중입니다. 잠시 후 다시 시도해주세요.");
      return;
    }

    new window.daum.Postcode({
      oncomplete: (data) => {
        const address = data.roadAddress || data.jibunAddress;

        setFormData((prev) => ({
          ...prev,
          deliveryPostalCode: data.zonecode,
          deliveryAddress: address,
        }));
      },
    }).open();
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "productId") {
      const product = products.find((p) => p.productId === value);
      if (product) {
        setFormData((prev) => ({
          ...prev,
          productId: value,
          unitPrice: product.price || "",
          supplierHubId: product.hubId || "",
        }));
      }
    }
  };

  const calculateTotal = () => {
    const price = Number(formData.unitPrice) || 0;
    const qty = Number(formData.quantity) || 0;
    return price * qty;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.deliveryAddress) {
      setError("배송 주소를 검색해주세요.");
      return;
    }

    setSubmitting(true);

    try {
      const submitData = {
        // 업체 정보
        supplierCompanyId: formData.supplierCompanyId,
        supplierHubId: formData.supplierHubId,
        receiverCompanyId: formData.receiverCompanyId,
        receiverHubId: formData.receiverHubId,
        // 상품 정보
        productId: formData.productId,
        quantity: Number(formData.quantity),
        unitPrice: Number(formData.unitPrice),
        // 수령자 정보
        receiverName: formData.receiverName,
        receiverPhone: formData.receiverPhone,
        receiverEmail: formData.receiverEmail,
        deliveryAddress: formData.deliveryAddress,
        deliveryAddressDetail: formData.deliveryAddressDetail,
        deliveryPostalCode: formData.deliveryPostalCode,
        deliveryNote: formData.deliveryNote,
        // 요청사항
        requestedDeliveryDate: formData.requestedDeliveryDate,
        requestedDeliveryTime: formData.requestedDeliveryTime,
        specialInstructions: formData.specialInstructions,
        // PG 결제 정보
        pgProvider: formData.pgProvider,
        pgPaymentId: formData.pgPaymentId,
      };

      const res = await orderAPI.createOrder(submitData);
      alert("주문이 생성되었습니다.");
      navigate(`/company/orders/${res.data?.data?.orderId || ""}`);
    } catch (err) {
      setError(err.response?.data?.message || "주문 생성에 실패했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  // 내일 날짜 (최소 선택 가능 날짜)
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>새 주문</h1>
      </div>

      <div className="form-container">
        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* 업체 정보 */}
          <div className="form-section">
            <h2>업체 정보</h2>

            <div className="form-row">
              <div className="form-group">
                <label>공급 업체 ID *</label>
                <input
                  type="text"
                  name="supplierCompanyId"
                  value={formData.supplierCompanyId}
                  onChange={handleChange}
                  placeholder="공급 업체 ID"
                  required
                />
              </div>

              <div className="form-group">
                <label>공급 허브 *</label>
                <select
                  name="supplierHubId"
                  value={formData.supplierHubId}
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
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>수령 업체 ID *</label>
                <input
                  type="text"
                  name="receiverCompanyId"
                  value={formData.receiverCompanyId}
                  onChange={handleChange}
                  placeholder="수령 업체 ID"
                  required
                />
              </div>

              <div className="form-group">
                <label>수령 허브 *</label>
                <select
                  name="receiverHubId"
                  value={formData.receiverHubId}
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
            </div>
          </div>

          {/* 상품 정보 */}
          <div className="form-section">
            <h2>상품 정보</h2>

            <div className="form-group">
              <label>상품 선택 *</label>
              <select
                name="productId"
                value={formData.productId}
                onChange={handleChange}
                required
              >
                <option value="">상품을 선택하세요</option>
                {products.map((product) => (
                  <option key={product.productId} value={product.productId}>
                    {product.name} - {product.price?.toLocaleString()}원
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>수량 *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleChange}
                  min="1"
                  required
                />
              </div>

              <div className="form-group">
                <label>단가 (원) *</label>
                <input
                  type="number"
                  name="unitPrice"
                  value={formData.unitPrice}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>
            </div>

            <div className="order-summary">
              <p>
                총액: <strong>{calculateTotal().toLocaleString()}원</strong>
              </p>
            </div>
          </div>

          {/* 수령자 정보 */}
          <div className="form-section">
            <h2>수령자 정보</h2>

            <div className="form-row">
              <div className="form-group">
                <label>수령인 이름 *</label>
                <input
                  type="text"
                  name="receiverName"
                  value={formData.receiverName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>연락처 *</label>
                <input
                  type="tel"
                  name="receiverPhone"
                  value={formData.receiverPhone}
                  onChange={handleChange}
                  placeholder="010-1234-5678"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>이메일 *</label>
              <input
                type="email"
                name="receiverEmail"
                value={formData.receiverEmail}
                onChange={handleChange}
                placeholder="example@email.com"
                required
              />
            </div>
          </div>

          {/* 배송지 정보 */}
          <div className="form-section">
            <h2>배송지 정보</h2>

            <div className="form-group">
              <label>우편번호 *</label>
              <div className="input-with-button">
                <input
                  type="text"
                  name="deliveryPostalCode"
                  value={formData.deliveryPostalCode}
                  readOnly
                  placeholder="주소 검색을 클릭하세요"
                  required
                />
                <button
                  type="button"
                  onClick={openAddressSearch}
                  className="search-btn"
                >
                  주소 검색
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>기본 주소 *</label>
              <input
                type="text"
                name="deliveryAddress"
                value={formData.deliveryAddress}
                readOnly
                placeholder="주소 검색으로 입력됩니다"
                required
              />
            </div>

            <div className="form-group">
              <label>상세 주소</label>
              <input
                type="text"
                name="deliveryAddressDetail"
                value={formData.deliveryAddressDetail}
                onChange={handleChange}
                placeholder="동/호수, 건물명 등"
              />
            </div>

            <div className="form-group">
              <label>배송 메모</label>
              <input
                type="text"
                name="deliveryNote"
                value={formData.deliveryNote}
                onChange={handleChange}
                placeholder="문 앞에 놔주세요 / 경비실에 맡겨주세요"
              />
            </div>
          </div>

          {/* 배송 요청 */}
          <div className="form-section">
            <h2>배송 요청</h2>

            <div className="form-row">
              <div className="form-group">
                <label>희망 배송일 *</label>
                <input
                  type="date"
                  name="requestedDeliveryDate"
                  value={formData.requestedDeliveryDate}
                  onChange={handleChange}
                  min={getTomorrowDate()}
                  required
                />
              </div>

              <div className="form-group">
                <label>희망 배송 시간 *</label>
                <input
                  type="time"
                  name="requestedDeliveryTime"
                  value={formData.requestedDeliveryTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>특별 요청사항</label>
              <textarea
                name="specialInstructions"
                value={formData.specialInstructions}
                onChange={handleChange}
                placeholder="예: 파손주의, 냉장보관 필요"
                rows={3}
              />
            </div>
          </div>

          {/* PG 결제 정보 */}
          <div className="form-section">
            <h2>결제 정보</h2>

            <div className="form-row">
              <div className="form-group">
                <label>PG 제공자 *</label>
                <select
                  name="pgProvider"
                  value={formData.pgProvider}
                  onChange={handleChange}
                  required
                >
                  <option value="TOSS_PAYMENTS">토스페이먼츠</option>
                  <option value="KAKAO_PAY">카카오페이</option>
                  <option value="NAVER_PAY">네이버페이</option>
                  <option value="NICE_PAY">나이스페이</option>
                </select>
              </div>

              <div className="form-group">
                <label>PG 결제 ID *</label>
                <input
                  type="text"
                  name="pgPaymentId"
                  value={formData.pgPaymentId}
                  onChange={handleChange}
                  placeholder="결제 완료 후 발급된 ID"
                  required
                />
              </div>
            </div>
          </div>

          {/* 제출 버튼 */}
          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate("/company/orders")}
              className="cancel-btn"
            >
              취소
            </button>
            <button type="submit" className="primary-btn" disabled={submitting}>
              {submitting ? "주문 생성 중..." : "주문하기"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
