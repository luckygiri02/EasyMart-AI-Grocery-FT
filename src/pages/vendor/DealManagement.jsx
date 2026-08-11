import React, {
  useEffect,
  useState
} from "react";

import { useAuth }
from "../../context/AuthContext";

import CreateDealForm
from "../../components/CreateDealForm";

import "../../styles/dealManagement.css";

const API_URL = import.meta.env.VITE_API_URL;

const DealManagement = () => {

  const { token } = useAuth();

  const [deals, setDeals] = useState([]);

  const [categories, setCategories] = useState([]);

  const [editingDeal, setEditingDeal] = useState(null);

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(true);

  /* =========================================
     FETCH DATA
  ========================================= */

  const fetchData = async () => {

    try {

      setLoading(true);

      const headers = {
        Authorization: `Bearer ${token}`
      };

      const [
        dRes,
        cRes
      ] = await Promise.all([

        fetch(
          `${API_URL}/api/deals`,
          { headers }
        ),

        fetch(
          `${API_URL}/api/categories`
        )

      ]);

      /* =========================================
         CHECK API RESPONSES
      ========================================= */

      if (!dRes.ok) {
        throw new Error(
          `Failed to fetch deals: ${dRes.status}`
        );
      }

      if (!cRes.ok) {
        throw new Error(
          `Failed to fetch categories: ${cRes.status}`
        );
      }

      const dealsData =
        await dRes.json();

      const categoriesData =
        await cRes.json();

      setDeals(
        Array.isArray(dealsData)
          ? dealsData
          : []
      );

      setCategories(
        Array.isArray(categoriesData)
          ? categoriesData
          : []
      );

    } catch (err) {

      console.error(
        "Deal management fetch error:",
        err
      );

    } finally {

      setLoading(false);

    }
  };

  /* =========================================
     FETCH WHEN TOKEN CHANGES
  ========================================= */

  useEffect(() => {

    if (token) {
      fetchData();
    }

  }, [token]);

  /* =========================================
     LOADING
  ========================================= */

  if (loading) {

    return (
      <div className="loading">
        Loading...
      </div>
    );

  }

  /* =========================================
     UI
  ========================================= */

  return (

    <div className="deal-management-container">

      {/* HEADER */}

      <div className="deal-header">

        <h1>
          Deal Management
        </h1>

        <button
          className="btn-primary"
          onClick={() => {

            setEditingDeal(null);

            setShowForm(true);

          }}
        >
          + New Deal
        </button>

      </div>


      {/* DEALS GRID */}

      <div className="deals-grid">

        {
          deals.map((deal) => (

            <div
              key={deal._id}
              className="deal-card"
            >

              <h3>
                {deal.name}
              </h3>

              <p>
                {
                  deal.dealType?.replaceAll(
                    "_",
                    " "
                  )
                }
              </p>

              <button
                className="edit-btn"
                onClick={() => {

                  setEditingDeal(deal);

                  setShowForm(true);

                }}
              >
                Edit
              </button>

            </div>

          ))
        }

      </div>


      {/* MODAL */}

      {
        showForm && (

          <div className="deal-form-overlay">

            <div className="deal-form-modal">

              <CreateDealForm

                token={token}

                categories={categories}

                editingDeal={editingDeal}

                onClose={() =>
                  setShowForm(false)
                }

                onSuccess={() => {

                  fetchData();

                  setShowForm(false);

                }}

              />

            </div>

          </div>

        )
      }

    </div>

  );
};

export default DealManagement;