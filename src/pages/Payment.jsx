import React, { useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import Navbar from "../components/Header";

const Payment = () => {
  const navigate = useNavigate();

  const { id: orderId } = useParams();

  const { clearCart } = useCart();

  const [loading, setLoading] = useState(false);

  // Backend API URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  /* =========================================================
     LOAD RAZORPAY
  ========================================================= */

  const loadScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");

      script.src = src;

      script.onload = () => {
        resolve(true);
      };

      script.onerror = () => {
        resolve(false);
      };

      document.body.appendChild(script);
    });
  };

  /* =========================================================
     HANDLE PAYMENT
  ========================================================= */

  const handlePayment = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      /* ===================================================
         LOAD RAZORPAY SDK
      =================================================== */

      const loaded = await loadScript(
        "https://checkout.razorpay.com/v1/checkout.js"
      );

      if (!loaded) {
        alert("Razorpay SDK failed to load");
        return;
      }

      /* ===================================================
         FETCH ORDER
      =================================================== */

      const orderRes = await axios.get(
        `${API_BASE_URL}/api/orders/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const order = orderRes.data;

      console.log("Order:", order);

      /* ===================================================
         CREATE RAZORPAY ORDER
      =================================================== */

      const razorRes = await axios.post(
        `${API_BASE_URL}/api/payment/create-order`,
        {
          orderId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      /* ===================================================
         RAZORPAY OPTIONS
      =================================================== */

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,

        amount: razorRes.data.amount,

        currency: "INR",

        name: "EasyMart",

        description: "EasyMart Payment",

        order_id: razorRes.data.id,

        /* ===============================================
           PAYMENT SUCCESS
        =============================================== */

        handler: async function (response) {
          try {
            console.log("💰 Payment Success:", response);

            /* ===========================================
               VERIFY PAYMENT
            =========================================== */

            const verifyRes = await axios.post(
              `${API_BASE_URL}/api/payment/verify`,
              {
                razorpay_order_id: response.razorpay_order_id,

                razorpay_payment_id: response.razorpay_payment_id,

                razorpay_signature: response.razorpay_signature,

                internal_order_id: orderId,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            console.log("✅ Verify:", verifyRes.data);

            /* ===========================================
               PAYMENT SUCCESS UPDATE
            =========================================== */

            if (verifyRes.data.success) {
              await axios.put(
                `${API_BASE_URL}/api/orders/${orderId}/payment-success`,
                {},
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              /* =========================================
                 CLEAR CART
              ========================================= */

              await clearCart();

              /* =========================================
                 SUCCESS PAGE
              ========================================= */

              navigate(`/order-success/${orderId}`, {
                replace: true,
              });
            }
          } catch (err) {
            console.error("Verify Error:", err);

            alert("Payment verification failed");
          }
        },

        /* ===============================================
           PREFILL
        =============================================== */

        prefill: {
          name: "EasyMart User",

          email: "user@example.com",

          contact: "9999999999",
        },

        /* ===============================================
           THEME
        =============================================== */

        theme: {
          color: "#16a34a",
        },
      };

      /* ===================================================
         OPEN PAYMENT
      =================================================== */

      const paymentObject = new window.Razorpay(options);

      paymentObject.open();
    } catch (err) {
      console.error(err);

      alert("Payment failed");
    } finally {
      setLoading(false);
    }
  };

  /* =========================================================
     UI
  ========================================================= */

  return (
    <>
      <div
        style={{
          minHeight: "100vh",
          background: "#f5f7fb",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "500px",
            background: "#fff",
            borderRadius: "22px",
            padding: "35px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
          }}
        >
          <h2
            style={{
              marginBottom: "10px",
            }}
          >
            Complete Payment 💳
          </h2>

          <p
            style={{
              color: "#6b7280",
              marginBottom: "25px",
            }}
          >
            Secure payment powered by Razorpay
          </p>

          <button
            onClick={handlePayment}
            disabled={loading}
            style={{
              width: "100%",
              padding: "16px",
              background: loading ? "#9ca3af" : "#16a34a",
              color: "#fff",
              border: "none",
              borderRadius: "16px",
              fontSize: "16px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            {loading ? "Processing..." : "Pay Now"}
          </button>
        </div>
      </div>
    </>
  );
};

export default Payment;