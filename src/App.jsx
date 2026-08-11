import React, { useEffect, useState, useRef } from "react";

import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import axios from "axios";

import { useAuth } from "./context/AuthContext";

// Pages
import Homepage from "./pages/Homepage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Products from "./pages/vendor/Products";
import VendorDashboard from "./pages/vendor/VendorHomepage";
import VendorProducts from "./pages/vendor/VendorProducts";
import Orders from "./pages/Orders";
import CategoryPage from "./pages/CategoryPage";
import UserAccount from "./pages/UserAccount";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Payment from "./pages/Payment";
import DealsPage from "./pages/DealsPage";
import OrderDetails from "./pages/OrderDetails";
import DealProductsPage from "./pages/DealProductsPage";
import ChatbotPage from "./pages/ChatbotPage";
import OrderSuccess from "./pages/OrderSuccess";
import VendorOrders from "./pages/vendor/VendorOrders";
import VendorDeals from "./pages/vendor/DealManagement";
import VendorNotification from "./components/VendorNotification";
import VendorAnalytics from "./pages/vendor/VendorAnalytics";
import VendorExpiry from "./pages/vendor/VendorExpiry";

import NotificationPopup from "./components/NotificationPopup";
const API_BASE_URL = import.meta.env.VITE_API_URL;
// JWT decode

function parseJwt(token) {
  if (!token) return null;

  try {
    const base64Url = token.split(".")[1];

    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");

    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")

        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))

        .join(""),
    );

    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

const App = () => {
  const { token } = useAuth();

  const navigate = useNavigate();

  const location = useLocation();

  /* =========================================
     GLOBAL USER NOTIFICATION
  ========================================= */

  const [notificationOrder, setNotificationOrder] = useState(null);

  const seenNotifications = useRef(
    JSON.parse(localStorage.getItem("seenNotifications") || "[]"),
  );

  const audio = useRef(new Audio("/sounds/notification.mp3.wav"));

  /* =========================================
     CHECK USER ORDERS
  ========================================= */

  const checkUserOrders = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) return;

      const userData = parseJwt(token);

      /* ONLY USERS */

      if (userData?.role === "vendor") {
        return;
      }

      const res = await axios.get(
  `${API_BASE_URL}/api/orders`,
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  },
);

      const orders = res.data || [];

      const accepted = orders.find(
        (o) =>
          o.vendorResponse === "accepted" &&
          !seenNotifications.current.includes(o._id),
      );

      if (accepted) {
        setNotificationOrder(accepted);

        seenNotifications.current = [
          ...seenNotifications.current,

          accepted._id,
        ];

        localStorage.setItem(
          "seenNotifications",

          JSON.stringify(seenNotifications.current),
        );

        audio.current.pause();

        audio.current.currentTime = 0;

        audio.current.play().catch(() => {});

        clearTimeout(window.notificationTimeout);

        window.notificationTimeout = setTimeout(() => {
          setNotificationOrder(null);
        }, 5000);
      }
    } catch (err) {
      console.log(err);
    }
  };

  /* =========================================
     AUTO REFRESH
  ========================================= */

  useEffect(() => {
    checkUserOrders();

    const interval = setInterval(() => {
      checkUserOrders();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  /* =========================================
     LOGIN REDIRECT
  ========================================= */

  useEffect(() => {
    if (token) {
      if (location.pathname === "/login" || location.pathname === "/register") {
        const userData = parseJwt(token);

        if (userData && userData.role === "vendor") {
          navigate("/vendor");
        } else {
          navigate("/home");
        }
      }
    }
  }, [token, navigate, location]);

  /* =========================================
     VENDOR ROUTE
  ========================================= */

  const VendorRoute = ({ children }) => {
    if (!token) return <Navigate to="/login" />;

    const userData = parseJwt(token);

    if (!userData || userData.role !== "vendor") {
      return <Navigate to="/home" />;
    }

    return children;
  };

  /* =========================================
     DEFAULT REDIRECT
  ========================================= */

  const DefaultRedirect = () => {
    if (!token) return <Navigate to="/login" />;

    const userData = parseJwt(token);

    return <Navigate to={userData?.role === "vendor" ? "/vendor" : "/home"} />;
  };

  /* =========================================
     UI
  ========================================= */

  return (
    <>
      {/* VENDOR POPUP */}

      <VendorNotification />

      {/* ROUTES */}

      <Routes>
        {/* AUTH */}

        <Route
          path="/login"
          element={!token ? <Login /> : <Navigate to="/" />}
        />

        <Route
          path="/register"
          element={!token ? <Register /> : <Navigate to="/" />}
        />

        {/* USER ROUTES */}

        <Route
          path="/home"
          element={token ? <Homepage /> : <Navigate to="/login" />}
        />

        <Route
          path="/profile"
          element={token ? <Profile /> : <Navigate to="/login" />}
        />

        <Route
          path="/cart"
          element={token ? <Cart /> : <Navigate to="/login" />}
        />

        <Route
          path="/checkout"
          element={token ? <Checkout /> : <Navigate to="/login" />}
        />

        <Route
          path="/account"
          element={token ? <UserAccount /> : <Navigate to="/login" />}
        />

        <Route
          path="/categories"
          element={token ? <CategoryPage /> : <Navigate to="/login" />}
        />

        <Route
          path="/products"
          element={token ? <Products /> : <Navigate to="/login" />}
        />

        <Route
          path="/orders"
          element={token ? <Orders /> : <Navigate to="/login" />}
        />

        <Route
          path="/orders/:id"
          element={token ? <OrderDetails /> : <Navigate to="/login" />}
        />

        <Route path="/vendor/expiry" element={<VendorExpiry />} />

        {/* VENDOR */}

        <Route
          path="/vendor"
          element={
            <VendorRoute>
              <VendorDashboard />
            </VendorRoute>
          }
        >
          <Route
            index
            element={
              <div
                style={{
                  padding: "20px",
                }}
              >
                <h2>Welcome to Vendor Dashboard 👋</h2>
              </div>
            }
          />

          <Route path="products" element={<VendorProducts />} />

          <Route path="orders" element={<VendorOrders />} />

          <Route path="deals" element={<VendorDeals />} />
        </Route>

        {/* CUSTOMER ROUTES */}

        <Route path="/deals" element={<DealsPage />} />

        <Route path="/deals/:id" element={<DealProductsPage />} />

        <Route path="/chatbot" element={<ChatbotPage />} />

        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/payment/:id" element={<Payment />} />

        <Route path="/order-success/:id" element={<OrderSuccess />} />

        <Route path="/vendor/analytics" element={<VendorAnalytics />} />

        {/* DEFAULT */}

        <Route path="*" element={<DefaultRedirect />} />
      </Routes>

      {/* GLOBAL USER POPUP */}

      {notificationOrder && (
        <NotificationPopup
          icon="🎉"
          title="Order Accepted"
          message={`Your order #${notificationOrder._id.slice(-6)} has been accepted`}
          eta={notificationOrder.estimatedDeliveryTime}
          onClose={() => setNotificationOrder(null)}
        />
      )}
    </>
  );
};

export default App;
