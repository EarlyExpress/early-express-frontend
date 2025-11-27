import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authAPI, hubAPI } from "../../api/endpoints";
import "./Auth.css";

export default function Signup() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
    name: "",
    slackId: "",
    hubId: "",
    companyId: "",
  });
  const [hubs, setHubs] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    loadHubs();
  }, []);

  const loadHubs = async () => {
    try {
      const res = await hubAPI.getHubs();
      setHubs(res.data || []);
    } catch {
      // 허브 목록 로드 실패 시 빈 배열 유지
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    setLoading(true);

    try {
      await authAPI.signup(formData);
      setSuccess(
        "회원가입이 완료되었습니다. 관리자 승인 후 로그인이 가능합니다."
      );
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "회원가입에 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card signup-card">
        <h1>Early Express</h1>
        <h2>회원가입</h2>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>사용자명 *</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="4~10자"
              minLength={4}
              maxLength={10}
              required
            />
          </div>

          <div className="form-group">
            <label>비밀번호 *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="8~15자"
              minLength={8}
              maxLength={15}
              required
            />
          </div>

          <div className="form-group">
            <label>비밀번호 확인 *</label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="비밀번호 재입력"
              required
            />
          </div>

          <div className="form-group">
            <label>이메일 *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="example@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>이름 *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="실명 입력"
              required
            />
          </div>

          <div className="form-group">
            <label>Slack ID</label>
            <input
              type="text"
              name="slackId"
              value={formData.slackId}
              onChange={handleChange}
              placeholder="U12345678"
              maxLength={20}
            />
          </div>

          <div className="form-group">
            <label>소속 업체 ID</label>
            <input
              type="text"
              name="companyId"
              value={formData.companyId}
              onChange={handleChange}
              placeholder="업체 ID 입력 (선택사항)"
            />
          </div>

          <div className="form-group">
            <label>소속 허브</label>
            <select name="hubId" value={formData.hubId} onChange={handleChange}>
              <option value="">허브 선택 (선택사항)</option>
              {hubs.map((hub) => (
                <option key={hub.hubId} value={hub.hubId}>
                  {hub.hubName}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "가입 요청 중..." : "회원가입"}
          </button>
        </form>

        <div className="auth-footer">
          <span>이미 계정이 있으신가요?</span>
          <Link to="/login">로그인</Link>
        </div>
      </div>
    </div>
  );
}
