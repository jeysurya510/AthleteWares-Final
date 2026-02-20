import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import "../../styles/adminLogin.css";

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        "http://localhost:5000/api/admin/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();

      if (!data.success) {
        setError("Invalid credentials");
        setLoading(false);
        return;
      }

      login(data);
      navigate("/admin/dashboard");
    } catch (err) {
      setError("Server error. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-bg">
      {/* Animated Floating Orbs */}
      <div className="floating-orb orb-1"></div>
      <div className="floating-orb orb-2"></div>
      
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <div className="admin-login-title">Admin Panel</div>

        {error && <div className="admin-error">{error}</div>}

        <input
          type="email"
          placeholder="Admin email"
          className="admin-input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />

        <input
          type="password"
          placeholder="Password"
          className="admin-input"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />

        <button 
          className={`admin-login-btn ${loading ? 'loading' : ''}`} 
          type="submit"
          disabled={loading}
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <div className="admin-login-footer">
          <a href="/forgot-password">Forgot Password?</a>
          <span style={{ margin: '0 10px', opacity: 0.3 }}>•</span>
          <a href="/">Back to Home</a>
        </div>
      </form>
    </div>
  );
}