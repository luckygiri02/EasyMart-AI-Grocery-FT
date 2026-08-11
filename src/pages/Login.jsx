import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/login.css";
import groceryImage from "../assets/logintheme.jpg";
import { useAuth } from "../context/AuthContext";
const API_BASE_URL = import.meta.env.VITE_API_URL;

// The parseJwt helper function is no longer needed here and has been removed.

const Login = () => {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  // The navigate function is no longer needed here for redirection after login.
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/login`, {
        identifier,
        password,
      });
      const token = response.data.token;

      // The only job of this component is to call login.
      // App.jsx will handle the redirection automatically.
      login(token);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  // Your JSX for the form remains the same
  return (
    <div className="login-page-wrapper">
      <div className="login-container-card">
        <div className="form-section">
          <div className="form-wrapper">
            <div className="form-header">
              <h1>Welcome Back!</h1>
              <p>Get your groceries delivered fresh from EasyMart.</p>
            </div>
            {error && <p className="error-message">{error}</p>}
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="identifier">Email or Phone</label>
                <div className="input-field">
                  <input
                    id="identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>
              <div className="input-group">
                <label htmlFor="password">Password</label>
                <div className="input-field">
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </div>
              <div className="form-actions">
                <Link to="/forgot-password" className="forgot-password-link">
                  Forgot Password?
                </Link>
              </div>

              <button type="submit" className="login-btn">
                Log In
              </button>
            </form>
            <div className="signup-prompt">
              <p>
                Don't have an account?{" "}
                <Link to="/register" className="signup-link">
                  Sign Up
                </Link>
              </p>
            </div>
          </div>
        </div>
        <div className="image-section">
          <img src={groceryImage} alt="Fresh Groceries" />
        </div>
      </div>
    </div>
  );
};

export default Login;
