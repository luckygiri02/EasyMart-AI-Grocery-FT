import React, { useState, useEffect } from 'react';
import axios from 'axios';
import "../../styles/products.css";

const API_URL = import.meta.env.VITE_API_URL;

const VendorProducts = () => {
  const [products, setProducts] = useState([]);
  const [categoryStats, setCategoryStats] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');

    axios.get(
      `${API_URL}/api/products/vendor/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )
      .then(res => {

        setProducts(res.data);

        // CATEGORY SALES
        const stats = {};

        res.data.forEach(p => {

          const cat =
            p.categoryId?.name || "Other";

          stats[cat] =
            (stats[cat] || 0) +
            (p.salesCount || 0);

        });

        setCategoryStats(stats);

      })
      .catch(err => {

        console.error(err);

        setError(
          'Failed to load products'
        );

      });

  }, []);

  return (

    <div>

      <h2>
        📦 My Products Dashboard
      </h2>


      {error && (
        <p className="error">
          {error}
        </p>
      )}


      {/* CATEGORY STATS */}

      <div className="category-stats">

        <h3>
          📊 Category Sales
        </h3>

        {Object.entries(categoryStats).map(
          ([cat, count]) => (

            <div
              key={cat}
              className="stat-box"
            >

              <span>
                {cat}
              </span>

              <strong>
                {count} sold
              </strong>

            </div>

          )
        )}

      </div>


      {/* PRODUCTS */}

      <div className="products-grid">

        {products.map(product => (

          <div
            key={product._id}
            className="product-card"
          >

            <h3>
              {product.name}
            </h3>

            <p className="price">
              ₹{product.price}
            </p>

            <p className="stock">
              Stock: {product.stock}
            </p>

            <p className="category">

              Category:{" "}

              {product.categoryId?.name ||
                "N/A"}

            </p>


            {/* 🔥 SALES */}

            <p className="sales">

              🔥 Sold:{" "}

              {product.salesCount || 0}

            </p>

          </div>

        ))}

      </div>

    </div>

  );
};

export default VendorProducts;