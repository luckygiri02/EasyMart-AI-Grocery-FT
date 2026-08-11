import React, { useState } from "react";
import axios from "axios";
import "../styles/ForgotPassword.css";

const ForgotPassword = () => {

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const API_URL = import.meta.env.VITE_API_URL;


  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {

      const res = await axios.post(
        `${API_URL}/api/auth/forgot-password`,
        { email }
      );

      setMessage(res.data.message);

    } catch (error) {

      console.error(
        "Forgot password error:",
        error
      );

      setMessage(
        "Something went wrong. Try again."
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="forgot-password-page">

      <div className="forgot-password-container">

        {/* TEXT LOGO */}

        <h1 className="fp-logo-text">

          <span className="fp-logo-easy">
            Easy
          </span>

          Mart

        </h1>


        <h4 className="fp-title">
          Forgot Password?
        </h4>


        <p className="fp-text">
          Enter your email and we’ll send you
          a link to reset your password.
        </p>


        <form onSubmit={handleSubmit}>

          <input
            type="email"
            className="fp-input"
            placeholder="Enter your email..."
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />


          <button
            className="fp-btn"
            disabled={loading}
          >

            {loading
              ? "Sending..."
              : "Send Reset Link"}

          </button>

        </form>


        {message && (

          <p className="fp-message">
            {message}
          </p>

        )}

      </div>

    </div>

  );

};

export default ForgotPassword;