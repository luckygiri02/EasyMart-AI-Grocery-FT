import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/ProductCard.css";

const API_URL = import.meta.env.VITE_API_URL;

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(false);

  // ============================
  // PRODUCT IMAGE URL
  // ============================
  const getImageUrl = (id) => {
    if (!id) return "/placeholder.png";

    return `${API_URL}/api/products/image/${id}`;
  };

  // ============================
  // DISCOUNT
  // ============================
  const hasDiscount =
    product.discountedPrice &&
    product.discountedPrice < product.price;

  // ============================
  // DEAL TIMER
  // ============================
  const daysLeft = product.dealEndDate
    ? Math.ceil(
        (new Date(product.dealEndDate) - new Date()) /
          (1000 * 60 * 60 * 24)
      )
    : null;

  // ============================
  // WISHLIST
  // ============================
  const toggleWishlist = (e) => {
    e.stopPropagation();

    setIsWishlisted((prev) => !prev);
  };

  // ============================
  // ADD TO CART
  // ============================
  const handleAddToCart = (e) => {
    e.stopPropagation();

    addToCart(product._id, 1);
  };

  // ============================
  // BUY NOW
  // ============================
  const handleBuyNow = async (e) => {
    e.stopPropagation();

    await addToCart(product._id, 1);

    navigate("/checkout");
  };

  // ============================
  // OPEN PRODUCT
  // ============================
  const handleProductClick = () => {
    navigate(`/product/${product._id}`);
  };

  return (
    <div
      className="modern-product-card"
      onClick={handleProductClick}
    >

      {/* ============================
          DISCOUNT RIBBON
      ============================ */}
      {hasDiscount && (
        <div className="deal-ribbon">
          {product.savingsPercentage}% OFF
        </div>
      )}

      {/* ============================
          SALE TIMER
      ============================ */}
      {daysLeft !== null && daysLeft >= 0 && (
        <div className="sale-timer">
          Ends in {daysLeft} days
        </div>
      )}

      {/* ============================
          IMAGE
      ============================ */}
      <div className="p-img-box">
        <img
          src={
            product.images?.length
              ? getImageUrl(product.images[0])
              : "/placeholder.png"
          }
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = "/placeholder.png";
          }}
        />
      </div>

      {/* ============================
          PRODUCT INFO
      ============================ */}
      <div className="p-info">

        {/* NAME + WISHLIST */}
        <div className="p-name-row">

          <h3 className="p-name">
            {product.name}
          </h3>

          <button
            type="button"
            className={`wishlist-btn ${
              isWishlisted ? "active" : ""
            }`}
            onClick={toggleWishlist}
            aria-label={
              isWishlisted
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
          >
            ❤
          </button>

        </div>

        {/* ============================
            PRICE
        ============================ */}
        <div className="price-row">

          {hasDiscount ? (
            <>
              <span className="discounted-price">
                ₹{product.discountedPrice}
              </span>

              <span className="original-price-strike">
                ₹{product.price}
              </span>
            </>
          ) : (
            <span className="discounted-price">
              ₹{product.price}
            </span>
          )}

        </div>

        {/* ============================
            DEAL NAME
        ============================ */}
        {product.dealName && (
          <div className="active-deal-name">
            🎉 {product.dealName}
          </div>
        )}

        {/* ============================
            ACTION BUTTONS
        ============================ */}
        <div className="product-actions">

          <button
            type="button"
            className="add-cart-btn"
            onClick={handleAddToCart}
          >
            Add to Cart
          </button>

          <button
            type="button"
            className="buy-now-btn"
            onClick={handleBuyNow}
          >
            Buy Now
          </button>

        </div>

      </div>

    </div>
  );
};

export default ProductCard;