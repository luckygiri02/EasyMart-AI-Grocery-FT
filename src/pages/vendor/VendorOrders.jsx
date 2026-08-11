import React, { useEffect, useState } from "react";

import axios from "axios";

import Navbar from "../../components/Header";
const API_URL = import.meta.env.VITE_API_URL;

const VendorOrders = () => {
  /* =========================================
     STATES
  ========================================= */

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  /* =========================================
     FETCH ORDERS
  ========================================= */

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(`${API_URL}/api/orders/vendor`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     AUTO REFRESH
  ========================================= */

  useEffect(() => {
    fetchOrders();

    const interval = setInterval(() => {
      fetchOrders();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  /* =========================================
     ACCEPT / REJECT
  ========================================= */

  const handleAction = async (orderId, action) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/api/orders/vendor/respond/${orderId}`,
        {
          action,

          estimatedTime: 30,
        },

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchOrders();
    } catch (err) {
      console.error(err);

      alert("Action failed");
    }
  };

  /* =========================================
     UPDATE LIVE STATUS
  ========================================= */

  const updateStatus = async (orderId, status) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `${API_URL}/api/orders/vendor/live-status/${orderId}`,
        {
          status,
        },

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchOrders();
    } catch (err) {
      console.error(err);
    }
  };

  /* =========================================
     LOADING
  ========================================= */

  if (loading) {
    return (
      <div
        style={{
          padding: "50px",
        }}
      >
        Loading Orders...
      </div>
    );
  }

  /* =========================================
     UI
  ========================================= */

  return (
    <>
      <Navbar />

      <div
        style={{
          padding: "30px",
          background: "#f4f7fe",
          minHeight: "100vh",
        }}
      >
        <h1
          style={{
            marginBottom: "25px",
            color: "#2b3674",
          }}
        >
          Vendor Orders 📦
        </h1>

        {orders.length === 0 ? (
          <div
            style={{
              background: "white",

              padding: "40px",

              borderRadius: "20px",
            }}
          >
            No Orders Yet 😴
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} style={cardStyle}>
              {/* TOP */}

              <div style={topStyle}>
                <div>
                  <h3>{order.userId?.name}</h3>

                  <p>{order.userId?.phoneNumber}</p>
                </div>

                <div>
                  <strong>₹{order.totalAmount}</strong>
                </div>
              </div>

              {/* PRODUCTS */}

              <div
                style={{
                  marginTop: "15px",
                }}
              >
                {order.products.map((p, i) => (
                  <div key={i}>
                    • {p.name} x{p.quantity}
                  </div>
                ))}
              </div>

              {/* STATUS */}

              <div
                style={{
                  marginTop: "20px",
                }}
              >
                <strong>Status: </strong>

                {order.liveStatus}
              </div>

              {/* ETA */}

              <div
                style={{
                  marginTop: "10px",
                }}
              >
                🚚 ETA: {order.estimatedDeliveryTime}
                mins
              </div>

              {/* TRACKING */}

              <select
                value={order.liveStatus}
                onChange={(e) =>
                  updateStatus(
                    order._id,

                    e.target.value,
                  )
                }
                style={selectStyle}
              >
                <option>Order Placed</option>

                <option>Preparing</option>

                <option>Picked Up</option>

                <option>On The Way</option>

                <option>Delivered</option>
              </select>

              {/* ACTIONS */}

              {order.vendorResponse === "pending" ? (
                <div
                  style={{
                    display: "flex",

                    gap: "10px",

                    marginTop: "20px",
                  }}
                >
                  <button
                    onClick={() =>
                      handleAction(
                        order._id,

                        "accept",
                      )
                    }
                    style={acceptBtn}
                  >
                    Accept
                  </button>

                  <button
                    onClick={() =>
                      handleAction(
                        order._id,

                        "reject",
                      )
                    }
                    style={rejectBtn}
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: "20px",

                    color: "#16a34a",

                    fontWeight: "700",
                  }}
                >
                  Order Processed
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
};

/* =========================================
   STYLES
========================================= */

const cardStyle = {
  background: "white",

  padding: "25px",

  borderRadius: "24px",

  marginBottom: "25px",

  boxShadow: "0px 10px 30px rgba(0,0,0,0.06)",
};

const topStyle = {
  display: "flex",

  justifyContent: "space-between",

  alignItems: "center",
};

const selectStyle = {
  marginTop: "20px",

  padding: "12px",

  borderRadius: "12px",

  border: "1px solid #ddd",

  width: "100%",
};

const acceptBtn = {
  flex: 1,

  padding: "14px",

  border: "none",

  borderRadius: "14px",

  background: "#16a34a",

  color: "white",

  cursor: "pointer",

  fontWeight: "700",
};

const rejectBtn = {
  flex: 1,

  padding: "14px",

  border: "none",

  borderRadius: "14px",

  background: "#ef4444",

  color: "white",

  cursor: "pointer",

  fontWeight: "700",
};

export default VendorOrders;
