import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation, NavLink } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import ProductForm from "./ProductForm";
import "../../styles/vendorHomepage.css";
const API_URL = import.meta.env.VITE_API_URL;

/* =========================================
   ICONS
========================================= */

const DashboardIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25a2.25 2.25 0 01-2.25-2.25v-2.25z"
    />
  </svg>
);

const ProductsIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.25 7.125C2.25 6.504 2.754 6 3.375 6h6c.621 0 1.125.504 1.125 1.125v3.75c0 .621-.504 1.125-1.125 1.125h-6A1.125 1.125 0 012.25 11.25v-4.125zM14.25 8.625c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v8.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-8.25zM3.75 16.125c0-.621.504-1.125 1.125-1.125h5.25c.621 0 1.125.504 1.125 1.125v2.25c0 .621-.504 1.125-1.125 1.125h-5.25a1.125 1.125 0 01-1.125-1.125v-2.25z"
    />
  </svg>
);

const OrdersIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 010 3.75H5.625a1.875 1.875 0 010-3.75z"
    />
  </svg>
);

const DealsIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581a2.25 2.25 0 003.182 0l4.318-4.318a2.25 2.25 0 000-3.182L11.159 3.659A2.25 2.25 0 009.568 3z"
    />
  </svg>
);

/* =========================================
   COMPONENT
========================================= */

const VendorHomepage = () => {
  const { token, logout } = useAuth();

  const navigate = useNavigate();

  const location = useLocation();

  const [products, setProducts] = useState([]);

  const [vendorName, setVendorName] = useState("Vendor");

  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [currentProduct, setCurrentProduct] = useState(null);

  /* =========================================
     PAGINATION
  ========================================= */

  const [currentPage, setCurrentPage] = useState(1);

  const productsPerPage = 5;

  const indexOfLastProduct = currentPage * productsPerPage;

  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;

  const currentProducts = products.slice(
    indexOfFirstProduct,
    indexOfLastProduct,
  );

  const totalPages = Math.ceil(products.length / productsPerPage);

  /* =========================================
     FETCH PRODUCTS
  ========================================= */

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/products/vendor/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     FETCH PROFILE
  ========================================= */

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/auth/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setVendorName(res.data.name || "Vendor");
      } catch (err) {
        console.log(err);
      }
    };

    if (token) {
      fetchProfile();

      fetchProducts();
    }
  }, [token]);

  /* =========================================
     IMAGE URL
  ========================================= */

  const getImageUrl = (id) => `http://localhost:5000/api/products/image/${id}`;
  /* =========================================
     IMPORT CSV
  ========================================= */

  const handleImport = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("file", file);

    try {
      await axios.post(`${API_URL}/api/products/import`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("✅ Products Imported Successfully");

      fetchProducts();
    } catch (err) {
      alert("❌ Import Failed");
    }
  };

  /* =========================================
     DELETE PRODUCT
  ========================================= */

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;

    try {
      await axios.delete(`${API_URL}/api/products/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchProducts();
    } catch (err) {
      alert("Delete failed");
    }
  };

  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = () => {
    logout();

    navigate("/login");
  };

  /* =========================================
     LOADING
  ========================================= */

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="vendor-dashboard-layout">
      {/* MODAL */}

      {isModalOpen && (
        <ProductForm
          product={currentProduct}
          onClose={() => setIsModalOpen(false)}
          onSubmit={() => {
            setIsModalOpen(false);

            fetchProducts();
          }}
        />
      )}

      {/* SIDEBAR */}

      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>EasyMart</h2>

          <span>Vendor Panel</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink
            to="/vendor"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <DashboardIcon />
            Dashboard
          </NavLink>

          <NavLink
            to="/vendor/products"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <ProductsIcon />
            Products
          </NavLink>

          <NavLink
            to="/vendor/orders"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <OrdersIcon />
            Orders
          </NavLink>

          <NavLink
            to="/vendor/deals"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            <DealsIcon />
            Deals
          </NavLink>

          <NavLink
            to="/vendor/analytics"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            📊 Analytics
          </NavLink>

          <NavLink
            to="/vendor/expiry"
            className={({ isActive }) =>
              isActive ? "nav-item active" : "nav-item"
            }
          >
            ⏳ Expiry Monitor
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <button
            onClick={handleLogout}
            className="nav-item logout-btn-sidebar"
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}

      <main className="main-content">
        <header className="main-content-header">
          <p className="greeting">
            Welcome back,
            <span className="vendor-name"> {vendorName}</span>
          </p>
        </header>

        {/* CHILD ROUTES */}

        {location.pathname !== "/vendor" && <Outlet />}

        {/* DASHBOARD */}

        {location.pathname === "/vendor" && (
          <>
            {/* TOP CARDS */}

            <section className="stats-grid">
              <div className="stat-card products">
                <div className="stat-text">
                  <h4>Total Products</h4>

                  <p>{products.length}</p>
                </div>

                <div className="stat-icon">📦</div>
              </div>

              <div className="stat-card sales">
                <div className="stat-text">
                  <h4>Total Sales</h4>

                  <p>₹0</p>
                </div>

                <div className="stat-icon">💰</div>
              </div>

              <div className="stat-card deals">
                <div className="stat-text">
                  <h4>Deals</h4>

                  <p>0</p>
                </div>

                <div className="stat-icon">🏷️</div>
              </div>
            </section>

            {/* PRODUCTS TABLE */}

            <section className="content-section">
              <div className="section-header">
                <h2>Manage Products</h2>

                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                  }}
                >
                  {/* IMPORT */}

                  <label
                    className="add-product-btn"
                    style={{
                      background: "#4CAF50",
                      cursor: "pointer",
                    }}
                  >
                    📥 Import CSV
                    <input
                      type="file"
                      accept=".csv,.xlsx"
                      hidden
                      onChange={handleImport}
                    />
                  </label>

                  {/* ADD PRODUCT */}

                  <button
                    className="add-product-btn"
                    onClick={() => {
                      setCurrentProduct(null);

                      setIsModalOpen(true);
                    }}
                  >
                    + Add Product
                  </button>
                </div>
              </div>

              {/* TABLE */}

              <div className="orders-table-container">
                <table className="orders-table">
                  <thead>
                    <tr>
                      <th>Image</th>

                      <th>Name</th>

                      <th>Price</th>

                      <th>Stock</th>

                      <th>Status</th>

                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentProducts.map((p) => (
                      <tr key={p._id}>
                        <td>
                          {p.images?.length ? (
                            <img
                              src={getImageUrl(p.images[0])}
                              className="product-thumbnail"
                              alt={p.name}
                            />
                          ) : (
                            "No Image"
                          )}
                        </td>

                        <td>{p.name}</td>

                        <td>₹{p.price}</td>

                        <td>{p.stock}</td>

                        <td>
                          <span
                            className={`badge ${
                              p.stock === 0
                                ? "out-stock"
                                : p.stock < 20
                                  ? "low-stock"
                                  : "in-stock"
                            }`}
                          >
                            {p.stock === 0
                              ? "Out of Stock"
                              : p.stock < 20
                                ? "Low Stock"
                                : "In Stock"}
                          </span>
                        </td>

                        <td
                          style={{
                            display: "flex",
                            gap: "10px",
                          }}
                        >
                          {/* EDIT */}

                          <button
                            onClick={() => {
                              setCurrentProduct(p);

                              setIsModalOpen(true);
                            }}
                            style={{
                              background: "#2196f3",
                              border: "none",
                              padding: "8px",
                              borderRadius: "8px",
                              cursor: "pointer",
                            }}
                          >
                            ✏️
                          </button>

                          {/* DELETE */}

                          <button
                            onClick={() => handleDelete(p._id)}
                            style={{
                              background: "#f44336",
                              border: "none",
                              padding: "8px",
                              borderRadius: "8px",
                              cursor: "pointer",
                            }}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}

              {totalPages > 1 && (
                <div className="pagination">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    ⬅ Prev
                  </button>

                  <span className="page-text">
                    Page {currentPage}
                    of {totalPages}
                  </span>

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next ➡
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default VendorHomepage;
