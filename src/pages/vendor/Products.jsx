import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import "../../styles/products.css";

const API_URL = import.meta.env.VITE_API_URL;

const Products = () => {
  const [products, setProducts] = useState([]);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const navigate = useNavigate();

  // 📌 LOAD PRODUCTS
  const fetchProducts = async () => {
    const token = localStorage.getItem('token');

    try {
      const res = await axios.get(
        `${API_URL}/api/products`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setProducts(res.data);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        'Failed to load products'
      );

    }
  };

  useEffect(() => {

    const token =
      localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    fetchProducts();

  }, [navigate]);

  // 📌 HANDLE FILE UPLOAD (CSV / EXCEL)
  const handleFileUpload = async (e) => {

    const file = e.target.files[0];

    if (!file) return;

    const token =
      localStorage.getItem('token');

    const formData = new FormData();

    formData.append(
      'file',
      file
    );

    try {

      setUploading(true);

      await axios.post(
        `${API_URL}/api/products/import`,
        formData,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,

            'Content-Type':
              'multipart/form-data'
          }
        }
      );

      alert(
        "✅ Products Imported Successfully"
      );

      // Reload products
      fetchProducts();

    } catch (err) {

      console.error(err);

      alert(
        "❌ Import Failed"
      );

    } finally {

      setUploading(false);

    }
  };

  return (

    <div className="products-page">

      {/* HEADER */}

      <div className="products-header">

        <h2>
          Products
        </h2>

        <div className="product-actions">

          {/* 📌 IMPORT BUTTON */}

          <label className="import-btn">

            📥 Import CSV / Excel

            <input
              type="file"
              accept=".csv, .xlsx, .xls"
              onChange={handleFileUpload}
              hidden
            />

          </label>

        </div>

      </div>


      {error && (
        <p className="error">
          {error}
        </p>
      )}


      {uploading && (
        <p className="loading">
          Uploading & Processing...
        </p>
      )}


      {/* PRODUCT GRID */}

      <div className="products-grid">

        {products.map(product => (

          <div
            key={product._id}
            className="product-card"
          >

            <h3>
              {product.name}
            </h3>

            <p>
              ₹{product.price}
            </p>

            <p>
              Stock: {product.stock}
            </p>

            <button
              onClick={() =>
                navigate(
                  `/orders?productId=${product._id}`
                )
              }
            >
              Add to Order
            </button>

          </div>

        ))}

      </div>

    </div>

  );
};

export default Products;