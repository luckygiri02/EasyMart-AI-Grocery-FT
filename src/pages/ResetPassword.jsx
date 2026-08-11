import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import "../styles/ResetPassword.css";

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const ResetPassword = () => {
  const query = useQuery();
  const navigate = useNavigate();

  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Backend API URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    setToken(query.get("token") || "");
    setEmail(query.get("email") || "");
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirm) {
      setMessage("Passwords do not match!");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/auth/reset-password`,
        {
          token,
          password,
          email,
        }
      );

      setMessage(res.data.message);

      if (res.status === 200) {
        setTimeout(() => navigate("/login"), 2000);
      }
    } catch {
      setMessage("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div>

        {/* TEXT LOGO */}
        <h1 className="rp-logo-text">
          <span className="rp-logo-easy">Easy</span>Mart
        </h1>

        <h2 className="rp-title">
          Reset Password
        </h2>

        <p className="rp-text">
          Enter your new password below.
        </p>

        <form onSubmit={handleSubmit}>

          <input
            type="password"
            className="rp-input"
            placeholder="New Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          <input
            type="password"
            className="rp-input"
            placeholder="Confirm Password"
            value={confirm}
            onChange={(e) =>
              setConfirm(e.target.value)
            }
            required
          />

          <button
            className="rp-btn"
            disabled={loading}
          >
            {loading
              ? "Updating..."
              : "Update Password"}
          </button>

        </form>

        {message && (
          <p className="rp-message">
            {message}
          </p>
        )}

      </div>
    </div>
  );
};

export default ResetPassword;