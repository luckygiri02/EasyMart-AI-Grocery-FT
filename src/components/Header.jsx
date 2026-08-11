import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "../styles/Header.css";
import SmartSearch from "./SmartSearch";
import ProductModal from "./ProductModal";

const Header = () => {
  const { logout, user } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState(null);

  return (
    <>
      <header className="main-header">
        <div className="header-left" onClick={() => navigate("/home")}>
          <span className="logo-easy">Easy</span>
          <span className="logo-mart">Mart</span>
        </div>

        {/* 🔍 Smart Search */}
        <SmartSearch onSelect={(product) => setSelectedProduct(product)} />

        <nav className="header-nav">
          <Link to="/home">Home</Link>
          <Link to="/deals">Deals</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/account">Account</Link>
        </nav>

        <div className="header-actions">
          <button onClick={() => navigate("/cart")}>
            Cart ({cart.items?.length || 0})
          </button>
          {user && (
            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </header>

      {/* 🪟 Product Modal */}
      <ProductModal
        isOpen={!!selectedProduct}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </>
  );
};

export default Header;
