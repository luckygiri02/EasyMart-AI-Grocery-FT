import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/ProductModal.css';

const API_URL = import.meta.env.VITE_API_URL;

const ProductModal = ({ isOpen, onClose, product }) => {
  const { addToCart, loading } = useCart();
  const navigate = useNavigate();

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedImageIndex(0);
    setQuantity(1);
  }, [product]);

  if (!isOpen || !product) return null;

  // ============================
  // DISCOUNT
  // ============================
  const hasDiscount =
    product.discountedPrice &&
    product.discountedPrice < product.price;

  const currentPrice = hasDiscount
    ? product.discountedPrice
    : product.price;

  // ============================
  // PRODUCT IMAGE URL
  // ============================
  const getImageUrl = (imageId) => {
    if (!imageId) {
      return '/placeholder.png';
    }

    return `${API_URL}/api/products/image/${imageId}`;
  };

  // ============================
  // MAIN IMAGE
  // ============================
  const mainImage = product.images?.[selectedImageIndex]
    ? getImageUrl(product.images[selectedImageIndex])
    : '/placeholder.png';

  // ============================
  // ADD TO CART
  // ============================
  const handleAddToCart = async () => {
    try {
      await addToCart(product._id, quantity);
    } catch (error) {
      console.error('Failed to add product to cart:', error);
    }
  };

  // ============================
  // BUY NOW
  // ============================
  const handleBuyNow = async () => {
    try {
      await addToCart(product._id, quantity);
      navigate('/checkout');
    } catch (error) {
      console.error('Buy now failed:', error);
    }
  };

  // ============================
  // IMAGE ERROR FALLBACK
  // ============================
  const handleImageError = (e) => {
    e.currentTarget.src = '/placeholder.png';
  };

  return (
    <div
      className="p-modal-overlay"
      onClick={onClose}
    >

      <div
        className="p-modal-container"
        onClick={(e) => e.stopPropagation()}
      >

        {/* CLOSE BUTTON */}
        <button
          className="p-modal-close"
          onClick={onClose}
          type="button"
          aria-label="Close product details"
        >
          ×
        </button>

        <div className="p-modal-content-grid">

          {/* =====================================================
              LEFT: IMAGE SECTION
          ====================================================== */}
          <div className="p-modal-image-column">

            <div className="p-modal-main-img-wrapper">

              {hasDiscount && (
                <div className="p-modal-discount-badge">
                  {product.savingsPercentage}% OFF
                </div>
              )}

              <img
                src={mainImage}
                alt={product.name}
                className="p-modal-img-tag"
                onError={handleImageError}
              />

            </div>

            {/* THUMBNAILS */}
            {product.images?.length > 1 && (
              <div className="p-modal-thumb-list">

                {product.images.map((img, idx) => (
                  <img
                    key={idx}
                    src={getImageUrl(img)}
                    alt={`${product.name} ${idx + 1}`}
                    className={`p-modal-thumb ${
                      selectedImageIndex === idx
                        ? 'active'
                        : ''
                    }`}
                    onClick={() =>
                      setSelectedImageIndex(idx)
                    }
                    onError={handleImageError}
                  />
                ))}

              </div>
            )}

          </div>

          {/* =====================================================
              RIGHT: DETAILS SECTION
          ====================================================== */}
          <div className="p-modal-info-column">

            {/* PRODUCT NAME */}
            <h2 className="p-modal-title">
              {product.name}
            </h2>

            {/* CATEGORY */}
            <p className="p-modal-category-text">
              {product.categoryId?.name || 'Category'}
            </p>

            {/* PRICE */}
            <div className="p-modal-price-row">

              <span className="p-modal-current-price">
                ₹{currentPrice}
              </span>

              {hasDiscount && (
                <span className="p-modal-old-price">
                  ₹{product.price}
                </span>
              )}

            </div>

            {/* QUANTITY */}
            <div className="p-modal-qty-row">

              <label>
                Quantity:
              </label>

              <div className="p-modal-qty-controls">

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.max(1, q - 1)
                    )
                  }
                  disabled={quantity <= 1}
                >
                  -
                </button>

                <span>
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => q + 1)
                  }
                >
                  +
                </button>

              </div>

            </div>

            {/* DESCRIPTION */}
            <div className="p-modal-desc-box">

              <h3>
                Description
              </h3>

              <p>
                {product.description ||
                  'No description provided.'}
              </p>

            </div>

            {/* ACTION BUTTONS */}
            <div className="p-modal-action-btns">

              <button
                type="button"
                className="p-modal-add-cart"
                onClick={handleAddToCart}
                disabled={loading}
              >
                {loading
                  ? 'Adding...'
                  : 'Add to Cart'}
              </button>

              <button
                type="button"
                className="p-modal-buy-now"
                onClick={handleBuyNow}
                disabled={loading}
              >
                {loading
                  ? 'Processing...'
                  : 'Buy Now'}
              </button>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ProductModal;