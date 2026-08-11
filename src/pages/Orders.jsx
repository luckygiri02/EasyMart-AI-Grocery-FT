import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

import {
  useNavigate
} from "react-router-dom";

import {
  useAuth
} from "../context/AuthContext";

import Header from "../components/Header";

import "../styles/MyOrders.css";


const Orders = () => {

  const { token } = useAuth();

  const navigate = useNavigate();

  const API_BASE_URL =
    import.meta.env.VITE_API_URL;


  /* =========================================
     STATES
  ========================================= */

  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [selectedStatus,
    setSelectedStatus] =
    useState("all");

  const [selectedOrder,
    setSelectedOrder] =
    useState(null);


  /* =========================================
     FETCH ORDERS
  ========================================= */

  const fetchOrders = async () => {

    try {

      const res =
        await axios.get(

          `${API_BASE_URL}/api/orders`,

          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }

        );

      setOrders(res.data);

    } catch (err) {

      console.log(
        "Failed to fetch orders:",
        err
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    if (!token) return;

    fetchOrders();

  }, [token]);


  /* =========================================
     FILTER
  ========================================= */

  const filteredOrders =

    selectedStatus === "all"

      ? orders

      : orders.filter(

          (order) =>

            order.status
              ?.toLowerCase()

            === selectedStatus

        );


  /* =========================================
     LOADING
  ========================================= */

  if (loading) {

    return (

      <div className="loading">

        Loading your orders...

      </div>

    );

  }


  /* =========================================
     UI
  ========================================= */

  return (

    <>

      <Header />


      <div className="orders-page">


        {/* HEADER */}

        <div className="orders-header">

          <h1>
            My Orders
          </h1>

        </div>


        {/* FILTERS */}

        <div className="order-filter-bar">

          <button
            className={
              selectedStatus === "all"
                ? "active"
                : ""
            }

            onClick={() =>
              setSelectedStatus("all")
            }
          >

            All

          </button>


          <button
            className={
              selectedStatus === "pending"
                ? "active"
                : ""
            }

            onClick={() =>
              setSelectedStatus("pending")
            }
          >

            Pending

          </button>


          <button
            className={
              selectedStatus === "delivered"
                ? "active"
                : ""
            }

            onClick={() =>
              setSelectedStatus(
                "delivered"
              )
            }
          >

            Delivered

          </button>


          <button
            className={
              selectedStatus === "cancelled"
                ? "active"
                : ""
            }

            onClick={() =>
              setSelectedStatus(
                "cancelled"
              )
            }
          >

            Cancelled

          </button>

        </div>


        {/* EMPTY */}

        {
          filteredOrders.length === 0 ? (

            <p className="no-orders">

              😢 No orders found

            </p>

          ) : (

            filteredOrders.map(
              (order) => (

                <div
                  key={order._id}

                  className="order-card"

                  onClick={() =>
                    setSelectedOrder(
                      order
                    )
                  }
                >


                  {/* TOP */}

                  <div className="order-top">

                    <span>

                      Order #

                      {
                        order._id
                          .slice(-6)
                      }

                    </span>


                    <span
                      className={`status ${order.status}`}
                    >

                      {
                        order.liveStatus ||
                        order.status
                      }

                    </span>

                  </div>


                  {/* PRODUCTS */}

                  <div className="order-products">

                    {
                      order.products
                        .slice(0, 3)
                        .map((item) => (

                          <img
                            key={item._id}

                            src={
                              item.image

                                ? `${API_BASE_URL}/api/products/image/${item.image}`

                                : "/placeholder.png"
                            }

                            alt={
                              item.name
                            }

                          />

                        ))
                    }

                  </div>


                  {/* FOOTER */}

                  <div className="order-footer">

                    <span>

                      ₹{
                        order.totalAmount
                      }

                    </span>


                    <span>

                      🚚 ETA:
                      {" "}

                      {
                        order.estimatedDeliveryTime
                      }

                      mins

                    </span>

                  </div>

                </div>

              )
            )

          )
        }


        {/* =========================================
           QUICK MODAL
        ========================================= */}

        {
          selectedOrder && (

            <div
              className="quick-order-modal"

              onClick={() =>
                setSelectedOrder(null)
              }
            >

              <div
                className="quick-order-content"

                onClick={(e) =>
                  e.stopPropagation()
                }
              >

                <h2>

                  Order #

                  {
                    selectedOrder._id
                      .slice(-6)
                  }

                </h2>


                <div className="quick-status">

                  {
                    selectedOrder.liveStatus ||
                    selectedOrder.status
                  }

                </div>


                <p>

                  Estimated Delivery:
                  {" "}

                  {
                    selectedOrder
                      .estimatedDeliveryTime
                  }

                  mins

                </p>


                <div className="quick-products">

                  {
                    selectedOrder.products
                      .slice(0, 3)
                      .map((item) => (

                        <div
                          key={item._id}
                        >

                          • {item.name}
                          {" "}
                          x{
                            item.quantity
                          }

                        </div>

                      ))
                  }

                </div>


                <div className="quick-actions">

                  <button
                    onClick={() =>
                      navigate(
                        `/orders/${selectedOrder._id}`
                      )
                    }
                  >

                    Full Details

                  </button>


                  <button
                    className="close-btn"

                    onClick={() =>
                      setSelectedOrder(
                        null
                      )
                    }
                  >

                    Close

                  </button>

                </div>

              </div>

            </div>

          )
        }

      </div>

    </>

  );

};


export default Orders;