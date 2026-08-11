import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/DealsPage.css";
import Header from "../components/Header";

const DealsPage = () => {
  const [deals, setDeals] = useState([]);
  const navigate = useNavigate();

  // Production backend URL
  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    axios
      .get(`${API_URL}/api/deals/active`)
      .then((res) => {
        setDeals(res.data);
      })
      .catch((err) => {
        console.error("Failed to load deals:", err);
      });
  }, []);

  return (
    <>
      <Header />

      <div className="deals-page">

        <div className="deals-page-header">
          <h1>🔥 Today’s Best Deals</h1>
          <p>Grab offers before they expire</p>
        </div>

        <div className="deals-grid">

          {deals.map((deal) => (
            <div
              key={deal._id}
              className="deal-card"
              onClick={() =>
                navigate(`/deals/${deal._id}`)
              }
            >

              <div className="deal-badge">

                {deal.dealType ===
                  "percentage_discount" &&
                  `${deal.value}% OFF`}

                {deal.dealType ===
                  "fixed_discount" &&
                  `₹${deal.value} OFF`}

              </div>


              <h3>
                {deal.name}
              </h3>


              <p>
                {deal.description ||
                  "Limited time deal!"}
              </p>


              <div className="deal-expiry">
                Ends on:{" "}
                {new Date(
                  deal.endDate
                ).toLocaleDateString()}
              </div>


              <button>
                View Products →
              </button>

            </div>
          ))}

        </div>

      </div>
    </>
  );
};

export default DealsPage;