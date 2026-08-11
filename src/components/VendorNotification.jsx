import React, {
  useEffect,
  useState,
  useRef,
} from "react";

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

const audio = new Audio(
  "/sounds/notification.mp3.wav"
);

/* =========================================
   ICONS
========================================= */

const BellIcon = () => (
  <svg
    className="bell-svg animate-bell"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth="2"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14.857 17.082a9.013 9.013 0 01-1.278 1.355 3.001 3.001 0 01-4.717 0 9.017 9.017 0 01-1.278-1.355C5.165 15.937 4 14.072 4 12c0-2.316 1.165-4.437 3.12-5.584C8.04 5.918 9 4.5 12 4.5s3.96 1.418 4.88 1.916C18.835 7.563 20 9.684 20 12c0 2.072-1.165 3.937-3.143 5.082z"
    />
  </svg>
);

/* =========================================
   COMPONENT
========================================= */

const VendorNotification = () => {
  const [popupOrder, setPopupOrder] = useState(null);

  const [seenOrders, setSeenOrders] = useState([]);

  const intervalRef = useRef(null);

  /* =========================================
     CHECK ORDERS
  ========================================= */

  const checkOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const user = JSON.parse(
        atob(token.split(".")[1])
      );

      /* ONLY VENDOR */

      if (user.role !== "vendor") {
        return;
      }

      /* FETCH VENDOR ORDERS */

      const res = await axios.get(
        `${API_URL}/api/orders/vendor`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const orders = Array.isArray(res.data)
        ? res.data
        : [];

      /* FIND PENDING ORDER */

      const pending = orders.find(
        (o) => o.vendorResponse === "pending"
      );

      /* SHOW POPUP */

      if (
        pending &&
        !seenOrders.includes(pending._id)
      ) {
        setPopupOrder(pending);

        setSeenOrders((prev) => [
          ...prev,
          pending._id,
        ]);

        audio.play().catch(() => {});
      }
    } catch (err) {
      console.error(
        "Vendor Notification Error:",
        err
      );
    }
  };

  /* =========================================
     POLLING
  ========================================= */

  useEffect(() => {
    checkOrders();

    intervalRef.current = setInterval(() => {
      checkOrders();
    }, 10000);

    return () => {
      clearInterval(intervalRef.current);
    };
  }, []);

  /* =========================================
     ACCEPT / REJECT
  ========================================= */

  const handleAction = async (action) => {
    try {
      const token = localStorage.getItem("token");

      if (!token || !popupOrder?._id) {
        return;
      }

      /* =========================================
         CORRECT ROUTE
      ========================================= */

      await axios.put(
        `${API_URL}/api/orders/vendor/respond/${popupOrder._id}`,
        {
          action,
          estimatedTime: 30,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      /* CLOSE POPUP */

      setPopupOrder(null);
    } catch (err) {
      console.error(
        "Vendor action failed:",
        err
      );
    }
  };

  /* =========================================
     EMPTY
  ========================================= */

  if (!popupOrder) {
    return null;
  }

  /* =========================================
     UI
  ========================================= */

  return (
    <div className="notification-card-container">

      <style>{`

        .notification-card-container {

          position: fixed;

          bottom: 24px;

          right: 24px;

          width: 380px;

          background: rgba(255,255,255,0.95);

          backdrop-filter: blur(16px);

          padding: 24px;

          border-radius: 24px;

          box-shadow:
            0 20px 50px rgba(0,0,0,0.2);

          z-index: 999999;
        }

        .notify-header {

          display: flex;

          align-items: center;

          gap: 14px;

          margin-bottom: 20px;
        }

        .notify-icon-box {

          width: 52px;

          height: 52px;

          border-radius: 16px;

          background: #f0fdf4;

          color: #10b981;

          display: flex;

          align-items: center;

          justify-content: center;
        }

        .notify-title-group h3 {

          margin: 0;

          font-size: 18px;

          font-weight: 800;
        }

        .notify-title-group p {

          margin: 0;

          color: #64748b;
        }

        .customer-meta-card {

          background: #f8fafc;

          padding: 16px;

          border-radius: 16px;

          margin-bottom: 18px;
        }

        .item-row {

          display: flex;

          justify-content: space-between;

          margin-bottom: 8px;
        }

        .total-summary {

          background: #ecfdf5;

          padding: 16px;

          border-radius: 16px;

          margin-top: 15px;

          margin-bottom: 20px;

          display: flex;

          justify-content: space-between;

          font-weight: 700;
        }

        .action-hub {

          display: flex;

          gap: 12px;
        }

        .btn-action-glow {

          flex: 1;

          border: none;

          padding: 14px;

          border-radius: 14px;

          cursor: pointer;

          font-weight: 700;
        }

        .accept {

          background: #10b981;

          color: white;
        }

        .reject {

          background: #ef4444;

          color: white;
        }

      `}</style>

      {/* HEADER */}

      <div className="notify-header">

        <div className="notify-icon-box">

          <BellIcon />

        </div>

        <div className="notify-title-group">

          <h3>
            Incoming Order
          </h3>

          <p>
            Real-time customer request
          </p>

        </div>

      </div>

      {/* CUSTOMER */}

      <div className="customer-meta-card">

        <div>
          👤{" "}
          {popupOrder.userId?.name}
        </div>

        <div>
          📞{" "}
          {popupOrder.userId?.phoneNumber}
        </div>

        <div>
          📍{" "}
          {popupOrder.shippingAddress?.street}
        </div>

      </div>

      {/* PRODUCTS */}

      <div>

        {popupOrder.products?.map((p, i) => (

          <div
            key={i}
            className="item-row"
          >

            <span>
              {p.name}
            </span>

            <span>
              x{p.quantity}
            </span>

          </div>

        ))}

      </div>

      {/* TOTAL */}

      <div className="total-summary">

        <span>
          Total
        </span>

        <strong>
          ₹{popupOrder.totalAmount}
        </strong>

      </div>

      {/* ACTIONS */}

      <div className="action-hub">

        <button
          className="btn-action-glow reject"
          onClick={() =>
            handleAction("reject")
          }
        >
          Reject
        </button>

        <button
          className="btn-action-glow accept"
          onClick={() =>
            handleAction("accept")
          }
        >
          Accept
        </button>

      </div>

    </div>
  );
};

export default VendorNotification;