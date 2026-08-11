import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import "../styles/DealProductsPage.css";
import Header from "../components/Header";

const DealProductsPage = () => {

  const { id } = useParams();

  const [deal, setDeal] = useState(null);
  const [products, setProducts] = useState([]);

  // Production backend
  const API_URL = import.meta.env.VITE_API_URL;


  useEffect(() => {

    axios
      .get(`${API_URL}/api/deals/${id}/products`)

      .then((res) => {

        setDeal(res.data.deal);
        setProducts(res.data.products);

      })

      .catch((err) => {

        console.error(
          "Failed to load deal products:",
          err
        );

      });

  }, [id]);


  if (!deal) {
    return <div>Loading Deal...</div>;
  }


  return (
    <>
      <Header />

      <div className="deal-products-page">

        <div className="deal-header">

          <h1>
            {deal.name}
          </h1>

          <p>
            Ends on{" "}
            {new Date(
              deal.endDate
            ).toLocaleDateString()}
          </p>

        </div>


        <div className="products-grid">

          {products.map((p) => (

            <ProductCard
              key={p._id}
              product={p}
            />

          ))}

        </div>

      </div>
    </>
  );
};

export default DealProductsPage;