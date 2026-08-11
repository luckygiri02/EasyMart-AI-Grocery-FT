import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

import {
  IndianRupee,
  ShoppingCart,
  Package,
  AlertTriangle,
  Sparkles,
  LayoutDashboard,
  Package2,
  Tag,
  BarChart3,
  LogOut
} from "lucide-react";

import {
  NavLink,
  useNavigate
} from "react-router-dom";

import "../../styles/VendorAnalytics.css";

const API_URL = import.meta.env.VITE_API_URL;


const VendorAnalytics = () => {

  const navigate = useNavigate();

  const handleLogout = () => {

    localStorage.removeItem("token");

    navigate("/login");
  };

  const [analytics, setAnalytics] =
    useState(null);

  const [loading, setLoading] =
    useState(true);


  /* =====================================================
     FETCH ANALYTICS
  ===================================================== */

  useEffect(() => {

    const fetchAnalytics = async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        const res =
  await axios.get(
    `${API_URL}/api/analytics/vendor`,
    {
      headers: {
        Authorization:
          `Bearer ${token}`
      }
    }
  );

        setAnalytics(
          res.data.analytics
        );

      } catch (err) {

        console.error(
          "Analytics Error:",
          err
        );

      } finally {

        setLoading(false);
      }
    };

    fetchAnalytics();

  }, []);


  /* =====================================================
     LOADING
  ===================================================== */

  if (loading) {

    return (
      <div className="analytics-loading">
        Loading Analytics...
      </div>
    );
  }


  /* =====================================================
     EMPTY
  ===================================================== */

  if (!analytics) {

    return (
      <div className="analytics-loading">
        Failed to load analytics.
      </div>
    );
  }


  /* =====================================================
     CHART DATA
  ===================================================== */

  const revenueData =
    analytics.monthlyRevenue.map(
      (item) => ({

        month:
          `M${item._id.month}`,

        revenue:
          item.revenue
      })
    );


  return (

    <div className="analytics-layout">


      {/* =============================================
         SIDEBAR
      ============================================= */}

      <div className="analytics-sidebar">

        <div className="sidebar-top">

          <h1 className="logo">
            EasyMart
          </h1>

          <p className="vendor-text">
            Vendor Panel
          </p>


          <div className="sidebar-links">

            <NavLink
              to="/vendor"
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <LayoutDashboard size={20} />
              Dashboard
            </NavLink>


            <NavLink
              to="/vendor/products"
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <Package2 size={20} />
              Products
            </NavLink>


            <NavLink
              to="/vendor/orders"
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <ShoppingCart size={20} />
              Orders
            </NavLink>


            <NavLink
              to="/vendor/deals"
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <Tag size={20} />
              Deals
            </NavLink>


            <NavLink
              to="/vendor/analytics"
              className={({ isActive }) =>
                isActive
                  ? "sidebar-link active"
                  : "sidebar-link"
              }
            >
              <BarChart3 size={20} />
              Analytics
            </NavLink>

          </div>

        </div>


        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          <LogOut size={20} />
          Logout
        </button>

      </div>


      {/* =============================================
         MAIN CONTENT
      ============================================= */}

      <div className="vendor-analytics-page">


      {/* =================================================
         HEADER
      ================================================= */}

      <div className="analytics-header">

        <div>
          <h1>
            Vendor Analytics Dashboard 📊
          </h1>

          <p>
            AI-powered business insights & reports
          </p>
        </div>

      </div>


      {/* =================================================
         TOP CARDS
      ================================================= */}

      <div className="analytics-cards">


        <div className="analytics-card revenue-card">

          <div className="card-icon">
            <IndianRupee size={28} />
          </div>

          <div>
            <h3>Total Revenue</h3>
            <h2>
              ₹{analytics.totalRevenue}
            </h2>
          </div>

        </div>


        <div className="analytics-card orders-card">

          <div className="card-icon">
            <ShoppingCart size={28} />
          </div>

          <div>
            <h3>Total Orders</h3>
            <h2>
              {analytics.totalOrders}
            </h2>
          </div>

        </div>


        <div className="analytics-card products-card">

          <div className="card-icon">
            <Package size={28} />
          </div>

          <div>
            <h3>Total Products</h3>
            <h2>
              {analytics.totalProducts}
            </h2>
          </div>

        </div>


        <div className="analytics-card pending-card">

          <div className="card-icon">
            <AlertTriangle size={28} />
          </div>

          <div>
            <h3>Pending Orders</h3>
            <h2>
              {analytics.pendingOrders}
            </h2>
          </div>

        </div>

      </div>


      {/* =================================================
         MAIN GRID
      ================================================= */}

      <div className="analytics-main-grid">


        {/* =============================================
           REVENUE CHART
        ============================================= */}

        <div className="analytics-box chart-box">

          <div className="box-header">
            <h2>
              Revenue Analytics 📈
            </h2>
          </div>

          <ResponsiveContainer
            width="100%"
            height={320}
          >

            <BarChart data={revenueData}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="month" />

              <YAxis />

              <Tooltip />

             <Bar
  dataKey="revenue"
  fill="#22c55e"
  radius={[10, 10, 0, 0]}
/>

            </BarChart>

          </ResponsiveContainer>

        </div>


        {/* =============================================
           AI INSIGHTS
        ============================================= */}

        <div className="analytics-box insights-box">

          <div className="box-header">

            <h2>
              <Sparkles size={20} />
              AI Insights
            </h2>

          </div>


          <div className="insights-list">

            {analytics.aiInsights.length > 0 ? (

              analytics.aiInsights.map(
                (insight, index) => (

                  <div
                    key={index}
                    className="insight-item"
                  >
                    {insight}
                  </div>
                )
              )

            ) : (

              <div className="insight-item">
                No AI insights available.
              </div>
            )}

          </div>

        </div>

      </div>
{/* =================================================
   AI SUMMARY CARDS
================================================= */}

<div className="ai-summary-grid">


  {/* STORE HEALTH */}

  <div className="ai-summary-card">

    <h3>
      🧠 Store Health
    </h3>

    <h1>
      {analytics.healthScore}%
    </h1>

    <p>
      AI-generated business score
    </p>

  </div>


  {/* PREDICTED REVENUE */}

  <div className="ai-summary-card">

    <h3>
      🔮 Predicted Revenue
    </h3>

    <h1>
      ₹{analytics.predictedRevenue}
    </h1>

    <p>
      Expected next-cycle revenue
    </p>

  </div>


  {/* PEAK ORDER TIME */}

  <div className="ai-summary-card">

    <h3>
      📈 Peak Order Time
    </h3>

    <h1>
      {analytics.peakHour}:00
    </h1>

    <p>
      Most active customer hour
    </p>

  </div>

</div>

      {/* =================================================
         SECOND GRID
      ================================================= */}

      <div className="analytics-main-grid">


        {/* =============================================
           TOP PRODUCTS
        ============================================= */}

        <div className="analytics-box">

          <div className="box-header">
            <h2>
              Top Selling Products 🏆
            </h2>
          </div>


          <div className="top-products-list">

            {analytics.topProducts.length > 0 ? (

              analytics.topProducts.map(
                (product, index) => (

                  <div
                    key={index}
                    className="product-item"
                  >

                    <img
                      src={
                        product.image ||
                        "https://via.placeholder.com/70"
                      }
                      alt="product"
                    />

                    <div>
                      <h4>
                        {product.name}
                      </h4>

                      <p>
                        Sold:
                        {" "}
                        {product.totalSold}
                      </p>
                    </div>

                  </div>
                )
              )

            ) : (

              <p>
                No sales yet.
              </p>
            )}

          </div>

        </div>


        {/* =============================================
           LOW STOCK
        ============================================= */}

        <div className="analytics-box">

          <div className="box-header">
            <h2>
              Low Stock Alerts ⚠
            </h2>
          </div>


          <div className="top-products-list">

            {analytics.lowStockProducts.length > 0 ? (

              analytics.lowStockProducts.map(
                (product, index) => (

                  <div
                    key={index}
                    className="product-item"
                  >

                    <img
                      src={
                        product.images?.[0] ||
                        "https://via.placeholder.com/70"
                      }
                      alt="product"
                    />

                    <div>

                      <h4>
                        {product.name}
                      </h4>

                      <p>
                        Remaining Stock:
                        {" "}
                        {product.stock}
                      </p>

                    </div>

                  </div>
                )
              )

            ) : (

              <p>
                All products are sufficiently stocked ✅
              </p>
            )}

          </div>

        </div>

      </div>


      {/* =================================================
         RECENT ORDERS
      ================================================= */}

      <div className="analytics-box recent-orders-box">

        <div className="box-header">
          <h2>
            Recent Orders 🛒
          </h2>
        </div>


        <div className="recent-orders-table">

          <table>

            <thead>
              <tr>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>


            <tbody>

              {analytics.recentOrders.map(
                (order, index) => (

                  <tr key={index}>

                    <td>
                      {order.userId?.name}
                    </td>

                    <td>
                      ₹{order.totalAmount}
                    </td>

                    <td>
                      <span className={`status-badge ${order.status}`}>
                        {order.status}
                      </span>
                    </td>

                  </tr>
                )
              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

    </div>
  );
};

export default VendorAnalytics;



