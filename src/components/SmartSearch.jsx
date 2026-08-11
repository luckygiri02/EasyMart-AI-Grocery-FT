import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/SmartSearch.css";

const API_URL = import.meta.env.VITE_API_URL;

const SmartSearch = ({ onSelect }) => {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);

  // ============================
  // LOAD PRODUCTS
  // ============================
  useEffect(() => {
    axios
      .get(`${API_URL}/api/products`)
      .then((res) => setProducts(res.data))
      .catch((err) => {
        console.error("Failed to load products:", err);
      });
  }, []);

  // ============================
  // FILTER PRODUCTS
  // ============================
  useEffect(() => {
    if (!query.trim()) {
      setFiltered([]);
      return;
    }

    const results = products.filter((p) =>
      p.name.toLowerCase().includes(query.toLowerCase())
    );

    setFiltered(results.slice(0, 6));
  }, [query, products]);

  // ============================
  // IMAGE URL
  // ============================
  const getImageUrl = (imageId) => {
    if (!imageId) {
      return "/placeholder.png";
    }

    return `${API_URL}/api/products/image/${imageId}`;
  };

  return (
    <div className="smart-search-container">

      {/* SEARCH INPUT */}
      <input
        type="text"
        placeholder="Search for products..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {/* SEARCH DROPDOWN */}
      {filtered.length > 0 && (
        <div className="search-dropdown">

          {filtered.map((product) => (
            <div
              key={product._id}
              className="search-item"
              onClick={() => {
                onSelect(product);
                setQuery("");
                setFiltered([]);
              }}
            >

              {/* PRODUCT IMAGE */}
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

              {/* PRODUCT NAME */}
              <span>
                {product.name}
              </span>

            </div>
          ))}

        </div>
      )}

    </div>
  );
};

export default SmartSearch;