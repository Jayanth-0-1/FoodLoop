import React, { useState } from "react";
import { signup, login } from "../auth";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(email, password, role);
      }
    } catch (err) {
      setError(err.message.replace("Firebase: ", "").replace(/\(auth.*\)/, ""));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-left">
        <div className="auth-brand">
          <span className="brand-icon">🍱</span>
          <h1>FoodLoop</h1>
          <p>Connecting surplus food with those who need it most.</p>
        </div>
        <ul className="auth-features">
          <li>🌱 Reduce food waste in your community</li>
          <li>🤝 Connect donors and recipients</li>
          <li>📍 Location-based donations</li>
          <li>⚡ Real-time status updates</li>
        </ul>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-tabs">
            <button
              className={isLogin ? "tab active" : "tab"}
              onClick={() => { setIsLogin(true); setError(""); }}
            >
              Login
            </button>
            <button
              className={!isLogin ? "tab active" : "tab"}
              onClick={() => { setIsLogin(false); setError(""); }}
            >
              Sign Up
            </button>
          </div>

          <h2>{isLogin ? "Welcome back!" : "Create account"}</h2>
          <p className="auth-subtitle">
            {isLogin
              ? "Log in to manage your food donations"
              : "Join FoodLoop and start making a difference"}
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {!isLogin && (
              <div className="form-group">
                <label>Account Type</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  style={{ width: "100%", padding: "0.8rem", borderRadius: "8px", border: "1px solid var(--border-color)", background: "var(--surface)", color: "var(--text-main)", fontSize: "1rem", marginTop: "0.5rem" }}
                >
                  <option value="user">Donor (Individual)</option>
                  <option value="ngo">NGO (Organization)</option>
                </select>
              </div>
            )}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Please wait…" : isLogin ? "Login →" : "Create Account →"}
            </button>
          </form>

          <p className="auth-toggle">
            {isLogin ? "New to FoodLoop? " : "Already have an account? "}
            <span onClick={() => { setIsLogin(!isLogin); setError(""); }}>
              {isLogin ? "Sign up free" : "Login"}
            </span>
          </p>


        </div>
      </div>
    </div>
  );
}
