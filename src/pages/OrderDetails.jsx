import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  useParams,
  useNavigate
} from "react-router-dom";

import {
  useAuth
} from "../context/AuthContext";

import Header from "../components/Header";

import "../styles/OrderDetails.css";


const OrderDetails = () => {

  const { id } = useParams();

  const { token } = useAuth();

  const navigate = useNavigate();

  const API_BASE_URL =
    import.meta.env.VITE_API_URL;


  /* =========================================
     STATES
  ========================================= */

  const [order, setOrder] =
    useState(null);

  const [loading, setLoading] =
    useState(true);


  /* =========================================
     FETCH ORDER
  ========================================= */

  const fetchOrder = async () => {

    try {

      const res =
        await axios.get(

          `${API_BASE_URL}/api/orders/${id}`,

          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }

        );

      setOrder(res.data);

    } catch (err) {

      console.error(
        "Failed to fetch order:",
        err
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    if (!token) return;

    fetchOrder();

    const interval =
      setInterval(() => {

        fetchOrder();

      }, 10000);


    return () =>
      clearInterval(interval);

  }, [id, token]);


  /* =========================================
     CANCEL ORDER
  ========================================= */

  const cancelOrder = async () => {

    if (
      !window.confirm(
        "Cancel this order?"
      )
    ) return;


    try {

      await axios.put(

        `${API_BASE_URL}/api/orders/${id}/cancel`,

        {},

        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }

      );


      fetchOrder();

    } catch (err) {

      console.log(
        "Cancel order failed:",
        err
      );

    }

  };


  /* =========================================
     REORDER
  ========================================= */

  const reorder = async () => {

    try {

      for (
        const p of order.products
      ) {

        await axios.post(

          `${API_BASE_URL}/api/cart/add`,

          {
            productId:
              p.productId._id,

            quantity:
              p.quantity
          },

          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }

        );

      }


      navigate("/cart");

    } catch (err) {

      console.log(
        "Reorder failed:",
        err
      );

    }

  };


  /* =========================================
     DOWNLOAD INVOICE
  ========================================= */

  const downloadInvoice =
    async () => {

      try {

        const res =
          await axios.get(

            `${API_BASE_URL}/api/orders/${id}/invoice`,

            {
              headers: {
                Authorization:
                  `Bearer ${token}`
              },

              responseType:
                "blob"
            }

          );


        const url =
          window.URL.createObjectURL(

            new Blob([res.data])
          );


        const a =
          document.createElement("a");


        a.href = url;


        a.download =
          `invoice_${id}.pdf`;


        document.body.appendChild(a);

        a.click();

        a.remove();

        window.URL.revokeObjectURL(
          url
        );

      } catch (err) {

        console.error(
          "Invoice download failed:",
          err
        );

        alert(
          "Invoice download failed"
        );

      }

    };


  /* =========================================
     LOADING
  ========================================= */

  if (loading) {

    return (

      <div className="loading">

        Loading order...

      </div>

    );

  }


  if (!order) {

    return (

      <div className="loading">

        Order not found

      </div>

    );

  }


  /* =========================================
     TRACKING STEPS
  ========================================= */

  const steps = [

    "pending",

    "accepted",

    "preparing",

    "out_for_delivery",

    "delivered"

  ];


  /* =========================================
     UI
  ========================================= */

  return (

    <>

      <Header />


      <div className="order-details-page">


        {/* HEADER */}

        <div className="order-header">

          <div>

            <h1>

              Order #

              {
                order._id
                  .slice(-6)
              }

            </h1>


            <div
              className={`status-pill ${order.status}`}
            >

              {
                order.liveStatus
              }

            </div>

          </div>


          <button
            className="invoice-btn"

            onClick={
              downloadInvoice
            }
          >

            📄 Invoice

          </button>

        </div>


        {/* ETA */}

        <div className="eta-card">

          <h2>

            🚚 Estimated Delivery

          </h2>


          <h1>

            {
              order.estimatedDeliveryTime
            }

            mins

          </h1>

        </div>


        {/* TRACKING */}

        <div className="tracking-container">

          {
            steps.map(
              (step, index) => (

                <div
                  key={step}

                  className={`track-step ${
                    steps.indexOf(
                      order.status
                    ) >= index
                      ? "done"
                      : ""
                  }`}
                >

                  <div className="circle">

                    {index + 1}

                  </div>


                  <span>

                    {
                      step.replaceAll(
                        "_",
                        " "
                      )
                    }

                  </span>

                </div>

              )
            )
          }

        </div>


        {/* PRODUCTS */}

        <div className="products-section">

          {
            order.products.map(
              (p) => (

                <div
                  key={p._id}

                  className="product-card"
                >

                  <img
                    src={
                      p.productId
                        ?.images?.[0]

                        ? `${API_BASE_URL}/api/products/image/${p.productId.images[0]}`

                        : "/placeholder.png"
                    }

                    alt={
                      p.productId
                        ?.name ||
                      p.name
                    }

                  />


                  <div className="product-info">

                    <h3>

                      {
                        p.productId
                          ?.name ||
                        p.name
                      }

                    </h3>


                    <p>

                      Qty:
                      {" "}
                      {p.quantity}

                    </p>


                    <strong>

                      ₹

                      {
                        p.priceAtPurchase *
                        p.quantity
                      }

                    </strong>

                  </div>

                </div>

              )
            )
          }

        </div>


        {/* SUMMARY */}

        <div className="summary-card">

          <div>

            <span>
              Total
            </span>

            <strong>

              ₹{
                order.totalAmount
              }

            </strong>

          </div>


          <div>

            <span>
              Payment
            </span>

            <strong>

              {
                order.paymentMethod
              }

            </strong>

          </div>


          <div>

            <span>
              Address
            </span>

            <strong>

              {
                order.shippingAddress
                  ?.street
              }

              ,{" "}

              {
                order.shippingAddress
                  ?.city
              }

            </strong>

          </div>

        </div>


        {/* ACTIONS */}

        <div className="order-actions">

          {
            order.status !==
              "cancelled"

            &&

            order.status !==
              "delivered"

            && (

              <button
                className="cancel-btn"

                onClick={
                  cancelOrder
                }
              >

                Cancel Order

              </button>

            )
          }


          <button
            className="reorder-btn"

            onClick={
              reorder
            }
          >

            Reorder

          </button>

        </div>


      </div>

    </>

  );

};


export default OrderDetails;