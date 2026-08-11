import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  AlertTriangle,
  PackageCheck,
  PackageX,
  CalendarDays,
  LayoutDashboard,
  Package,
  ShoppingCart,
  BadgePercent,
  BarChart3
} from "lucide-react";

import {
  Link
} from "react-router-dom";

import "../../styles/vendorExpiry.css";

const API_URL = import.meta.env.VITE_API_URL;

const VendorExpiry = () => {

  const [analytics, setAnalytics] =
    useState({
      fresh: 0,
      expiring: 0,
      expired: 0
    });

  const [expiringProducts, setExpiringProducts] =
    useState([]);

  const [expiredProducts, setExpiredProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  /* =====================================================
     FETCH DATA
  ===================================================== */

  useEffect(() => {

    fetchExpiryData();

  }, []);

  const fetchExpiryData =
    async () => {

      try {

        const token =
          localStorage.getItem("token");

        const headers = {
          Authorization:
            `Bearer ${token}`
        };


        /* =========================================
           ANALYTICS
        ========================================= */

        const analyticsRes =
          await axios.get(

            `${API_URL}/api/expiry/analytics`,

            { headers }
          );

        setAnalytics(
          analyticsRes.data.analytics
        );


        /* =========================================
           EXPIRING
        ========================================= */

        const expiringRes =
          await axios.get(

            `${API_URL}/api/expiry/expiring`,

            { headers }
          );

        setExpiringProducts(
          expiringRes.data.products
        );


        /* =========================================
           EXPIRED
        ========================================= */

        const expiredRes =
          await axios.get(

            `${API_URL}/api/expiry/expired`,

            { headers }
          );

        setExpiredProducts(
          expiredRes.data.products
        );

      } catch (err) {

        console.error(
          "Expiry data error:",
          err
        );

      } finally {

        setLoading(false);

      }
    };


  /* =====================================================
     UI
  ===================================================== */

  return (

    <div className="vendor-layout">


      {/* =========================================
         SIDEBAR
      ========================================= */}

      <aside className="vendor-sidebar">

        <h2>
          EasyMart Vendor
        </h2>


        <nav>

          <Link to="/vendor">

            <LayoutDashboard size={18} />

            Dashboard

          </Link>


          <Link to="/vendor/products">

            <Package size={18} />

            Products

          </Link>


          <Link to="/vendor/orders">

            <ShoppingCart size={18} />

            Orders

          </Link>


          <Link to="/vendor/deals">

            <BadgePercent size={18} />

            Deals

          </Link>


          <Link to="/vendor/analytics">

            <BarChart3 size={18} />

            Analytics

          </Link>


          <Link
            to="/vendor/expiry"
            className="active-link"
          >

            <CalendarDays size={18} />

            Expiry Monitor

          </Link>


          <div className="sidebar-bottom">

            <button
              className="logout-btn"
              onClick={() => {

                localStorage.removeItem(
                  "token"
                );

                localStorage.removeItem(
                  "user"
                );

                window.location.href =
                  "/login";

              }}
            >

              🚪 Logout

            </button>

          </div>

        </nav>

      </aside>


      {/* =========================================
         CONTENT
      ========================================= */}

      <main className="vendor-expiry-page">

        <div className="expiry-header">

          <h1>
            Expiry Monitoring
          </h1>

          <p>
            Monitor expiring &
            expired products
          </p>

        </div>


        {/* =====================================
           CARDS
        ===================================== */}

        <div className="expiry-cards">


          <div className="expiry-card fresh">

            <PackageCheck size={34} />

            <div>

              <h2>
                {analytics.fresh}
              </h2>

              <p>
                Fresh Products
              </p>

            </div>

          </div>


          <div className="expiry-card warning">

            <AlertTriangle size={34} />

            <div>

              <h2>
                {analytics.expiring}
              </h2>

              <p>
                Expiring Soon
              </p>

            </div>

          </div>


          <div className="expiry-card danger">

            <PackageX size={34} />

            <div>

              <h2>
                {analytics.expired}
              </h2>

              <p>
                Expired Products
              </p>

            </div>

          </div>

        </div>


        {/* =====================================
           ALERTS
        ===================================== */}

        {
          analytics.expiring > 0 && (

            <div className="expiry-alert">

              ⚠️ {analytics.expiring}
              products are expiring soon.
              Create discounts to reduce waste.

            </div>

          )
        }


        {/* =====================================
           EXPIRING TABLE
        ===================================== */}

        <div className="expiry-section">

          <h2>
            Expiring Soon
          </h2>


          <div className="expiry-table">

            {
              expiringProducts.length === 0 ? (

                <p>
                  No expiring products.
                </p>

              ) : (

                expiringProducts.map(product => (

                  <div
                    key={product._id}
                    className="expiry-row"
                  >

                    <span>
                      {product.name}
                    </span>

                    <span>
                      {product.stock} {product.unit}
                    </span>

                    <span>

                      {
                        product.expiryDate
                          ? new Date(
                              product.expiryDate
                            ).toLocaleDateString()
                          : "N/A"
                      }

                    </span>

                  </div>

                ))

              )
            }

          </div>

        </div>


        {/* =====================================
           EXPIRED TABLE
        ===================================== */}

        <div className="expiry-section">

          <h2>
            Expired Products
          </h2>


          <div className="expiry-table">

            {
              expiredProducts.length === 0 ? (

                <p>
                  No expired products.
                </p>

              ) : (

                expiredProducts.map(product => (

                  <div
                    key={product._id}
                    className="expiry-row expired-row"
                  >

                    <span>
                      {product.name}
                    </span>

                    <span>
                      {product.stock} {product.unit}
                    </span>

                    <span>

                      {
                        product.expiryDate
                          ? new Date(
                              product.expiryDate
                            ).toLocaleDateString()
                          : "N/A"
                      }

                    </span>

                  </div>

                ))

              )
            }

          </div>

        </div>

      </main>

    </div>

  );
};

export default VendorExpiry;