import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/categoryPage.css";
import ProductModal from "../components/ProductModal";
import ProductCard from "../components/ProductCard";

const CategoryPage = () => {
  const { cart } = useCart();
  const [productsByCategory, setProductsByCategory] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedCategories, setExpandedCategories] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const [aiRecommendations, setAiRecommendations] = useState({});
  const [aiLoading, setAiLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();
  const location = useLocation();

  const cartItemCount =
    cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const categoryImageMap = {
    Fruits: "/images/categories/fruits.jpeg",
    Vegetables: "/images/categories/Vegetables.jpg",
    Dairy: "/images/categories/Dairy.jpg",
    Bakery: "/images/categories/Bakery.jpg",
    Beverages: "/images/categories/Beverages.jpg",
    Snacks: "/images/categories/snacks.jpg",
    Meat: "/images/categories/meat.jpg",
    "Beauty & Personal Care": "/images/categories/beauty&persnoalcare.jpg",
    "Household Essentials": "/images/categories/Household Essentials.webp",
    Default: "/images/categories/default.jpg",
  };

  const openModal = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catRes, prodRes] = await Promise.all([
          axios.get(`${API_BASE_URL}/api/categories`),
          axios.get(`${API_BASE_URL}/api/products`),
        ]);

        const dbCategories = catRes.data.map((cat) => cat.name);
        setCategories(dbCategories);
        const products = prodRes.data;

        const grouped = dbCategories.reduce((acc, category) => {
          acc[category] = products.filter(
            (p) => p.categoryId?.name?.toLowerCase() === category.toLowerCase(),
          );
          return acc;
        }, {});

        setProductsByCategory(grouped);
        generateAiRecommendations(grouped, products);
      } catch (err) {
        setError("Failed to load. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const generateAiRecommendations = async (groupedProducts, allProducts) => {
    setAiLoading(true);
    const recommendations = {};
    try {
      for (const category of Object.keys(groupedProducts)) {
        if (groupedProducts[category].length > 0) {
          try {
            const response = await axios.post(
              `${API_BASE_URL}/api/ai/recommendations`,
              {
                products: groupedProducts[category],
                userId: localStorage.getItem("userId") || "anonymous",
              },
            );
            const recommendedIds = JSON.parse(response.data.content);
            recommendations[category] = allProducts.filter((p) =>
              recommendedIds.includes(p._id),
            );
          } catch (e) {
            recommendations[category] = groupedProducts[category].slice(0, 4);
          }
        }
      }
      setAiRecommendations(recommendations);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    try {
      const res = await axios.get(`${API_BASE_URL}/api/products`);
      const filtered = res.data.filter((p) =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
      setSearchResults(filtered);
    } catch (err) {
      setSearchResults([]);
    }
  };

  if (loading)
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );

  return (
    <div className="category-page">
      <header className="modern-header">
        <div className="header-container">
          <div className="logo-container" onClick={() => navigate("/")}>
            <h1 className="logo">EasyMart</h1>
            <span className="logo-subtitle">AI-Powered Shopping</span>
          </div>

          <form className="search-container" onSubmit={handleSearch}>
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="search-button">
                <i className="fas fa-search"></i>
              </button>
            </div>
          </form>

          <nav className="nav-container">
            <Link to="/" className="nav-link">
              Home
            </Link>
            <Link to="/categories" className="nav-link active">
              Categories
            </Link>
            <Link to="/cart" className="nav-link cart-link">
              <div className="cart-icon-wrapper">
                <i className="fas fa-shopping-cart"></i>
                {cartItemCount > 0 && (
                  <span className="cart-badge">{cartItemCount}</span>
                )}
              </div>
              <span>Cart</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="main-content">
        {searchResults ? (
          <div className="search-results-section">
            <div className="section-header">
              <h2>Results</h2>
              <button
                onClick={() => setSearchResults(null)}
                className="clear-btn"
              >
                Clear
              </button>
            </div>
            <div className="products-grid-view">
              {searchResults.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  onClick={() => openModal(p)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="categories-stack">
            {Object.keys(productsByCategory).map((category) => (
              <div
                key={category}
                id={`category-${category}`}
                className="category-group"
              >
                <div
                  className="category-banner"
                  onClick={() =>
                    setExpandedCategories((prev) => ({
                      ...prev,
                      [category]: !prev[category],
                    }))
                  }
                >
                  <div className="banner-img-wrapper">
                    <img
                      src={
                        categoryImageMap[category] ||
                        categoryImageMap["Default"]
                      }
                      alt={category}
                    />
                    <div className="banner-overlay">
                      <div className="overlay-content">
                        <h2 className="banner-title">{category}</h2>
                      </div>
                      <i
                        className={`fas ${expandedCategories[category] ? "fa-chevron-up" : "fa-chevron-down"} toggle-icon`}
                      ></i>
                    </div>
                  </div>
                </div>

                <div
                  className={`expanded-content ${expandedCategories[category] ? "show" : ""}`}
                >
                  {aiRecommendations[category]?.length > 0 && (
                    <div className="ai-rec-section">
                      <div className="ai-header">
                        <i className="fas fa-magic"></i> AI Recommended
                      </div>
                      <div className="horizontal-scroll">
                        {aiRecommendations[category].map((p) => (
                          <ProductCard
                            key={p._id}
                            product={p}
                            onClick={() => openModal(p)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="products-grid-view">
                    {productsByCategory[category].map((p) => (
                      <ProductCard
                        key={p._id}
                        product={p}
                        onClick={() => openModal(p)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <ProductModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default CategoryPage;
