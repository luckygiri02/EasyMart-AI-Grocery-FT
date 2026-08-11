import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Header";
import "../styles/OrderSuccess.css";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const API_BASE_URL = import.meta.env.VITE_API_URL;

  const downloadInvoice = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${API_BASE_URL}/api/orders/${id}/invoice`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        new Blob([res.data])
      );

      const link = document.createElement("a");

      link.href = url;

      link.setAttribute(
        "download",
        `invoice_${id.slice(-6)}.pdf`
      );

      document.body.appendChild(link);

      link.click();

      link.remove();

      window.URL.revokeObjectURL(url);

    } catch (err) {
      console.error(err);
      alert("Invoice download failed");
    }
  };

  return (
    <div className="order-success-page">

      <div className="success-container">

        {/* Animated Checkmark Circle */}
        <div className="animation-ctn">

          <div className="icon-circle">

            <svg
              className="checkmark"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 52 52"
            >

              <circle
                className="checkmark-circle"
                cx="26"
                cy="26"
                r="25"
                fill="none"
              />

              <path
                className="checkmark-check"
                fill="none"
                d="M14.1 27.2l7.1 7.2 16.7-16.8"
              />

            </svg>

          </div>

        </div>


        <div className="success-text">

          <h1>
            Order Placed Successfully!
          </h1>

          <p>
            Thank you for your purchase. Your order{" "}
            <strong>
              #{id.slice(-6).toUpperCase()}
            </strong>{" "}
            is being processed.
          </p>

          <span className="shipping-notice">
            🚚 Your items will be delivered within 2-4 business days.
          </span>

        </div>


        <div className="success-actions">

          <button
            onClick={downloadInvoice}
            className="btn-invoice"
          >
            <span className="icon">📄</span>
            Download Invoice
          </button>

          <button
            onClick={() => navigate("/home")}
            className="btn-home"
          >
            Continue Shopping
          </button>

        </div>


        <div className="confetti-container">

          {[...Array(12)].map((_, i) => (

            <div
              key={i}
              className={`confetti piece-${i}`}
            />

          ))}

        </div>

      </div>

    </div>
  );
};

export default OrderSuccess;