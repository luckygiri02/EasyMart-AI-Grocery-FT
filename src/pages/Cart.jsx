import React from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import "../styles/cart.css";
import noImage from "../assets/no-image.png";

const API_URL = import.meta.env.VITE_API_URL;

const CartPage = () => {

  const {
    cart,
    updateQty,
    removeItem,
    loading,
    refetch
  } = useCart();

  const {
    user,
    logout
  } = useAuth();

  const navigate = useNavigate();


  // Cart count for header
  const itemCount =
    cart.items?.reduce(
      (sum, i) =>
        sum + i.quantity,
      0
    ) || 0;


  // Product image URL
  const getImageUrl = (id) =>
    `${API_URL}/api/products/image/${id}`;


  const handleLogout = () => {

    logout();

    navigate("/login");

  };


  if (loading) {

    return (
      <div className="loading">
        Loading your cart...
      </div>
    );

  }


  if (!cart.items?.length) {

    return (

      <div>

        {/* SAME HEADER AS HOMEPAGE */}

        <header>

          <div
            className="logo"
            onClick={() =>
              navigate("/")
            }
          >
            EasyMart
          </div>


          <nav>

            <Link to="/">
              Search
            </Link>

            <Link to="/categories">
              Categories
            </Link>

            <Link to="/deals">
              Deals
            </Link>

            <Link to="/account">
              My Account
            </Link>


            <button
              className="cart-btn"
              onClick={() =>
                navigate("/cart")
              }
            >
              Cart {itemCount}
            </button>


            {user ? (

              <button
                onClick={
                  handleLogout
                }
                className="login-btn"
              >
                Logout
              </button>

            ) : (

              <button
                onClick={() =>
                  navigate("/login")
                }
                className="login-btn"
              >
                Login
              </button>

            )}

          </nav>

        </header>


        <main className="empty-cart-main">

          <div className="empty-cart">

            <h2>
              Your cart is empty
            </h2>

            <p>
              Start adding fresh
              groceries to your cart!
            </p>

            <Link
              to="/"
              className="continue-shopping-btn"
            >
              Continue Shopping
            </Link>

          </div>

        </main>

      </div>

    );

  }


  return (

    <div>

      {/* SAME NAVBAR AS HOMEPAGE */}

      <header>

        <div
          className="logo"
          onClick={() =>
            navigate("/")
          }
        >
          EasyMart
        </div>


        <nav>

          <Link to="/">
            Search
          </Link>

          <Link to="/categories">
            Categories
          </Link>

          <Link to="/deals">
            Deals
          </Link>

          <Link to="/account">
            My Account
          </Link>


          <button
            className="cart-btn"
            onClick={() =>
              navigate("/cart")
            }
          >
            Cart {itemCount}
          </button>


          {user ? (

            <button
              onClick={
                handleLogout
              }
              className="login-btn"
            >
              Logout
            </button>

          ) : (

            <button
              onClick={() =>
                navigate("/login")
              }
              className="login-btn"
            >
              Login
            </button>

          )}

        </nav>

      </header>


      <main className="cart-main">

        <section className="cart-header">

          <h1>
            Your Cart (
            {cart.items.length}
            {" "}items)
          </h1>

          <Link
            to="/"
            className="continue-shopping"
          >
            Continue Shopping
          </Link>

        </section>


        <div className="cart-items">

          {cart.items.map(
            (item) => {

              const p =
                item.productId;

              return (

                <div
                  key={item._id}
                  className="cart-item"
                >

                  <img
                    src={
                      p?.images?.length
                        ? getImageUrl(
                            p.images[0]
                          )
                        : noImage
                    }
                    alt={p?.name || "Product"}
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover"
                    }}
                  />


                  <div className="cart-details">

                    <h3>
                      {p.name}
                    </h3>


                    <p className="category">

                      Category:{" "}

                      {
                        p.categoryId?.name ||
                        "—"
                      }

                    </p>


                    <p className="price">

                      ₹
                      {item.priceAtAdd
                        .toLocaleString(
                          "en-IN"
                        )}
                      {" "}each

                    </p>


                    <div className="quantity-controls">

                      <button
                        onClick={() =>
                          updateQty(
                            p._id,
                            item.quantity - 1
                          )
                        }
                        disabled={
                          item.quantity <= 1
                        }
                      >
                        -
                      </button>


                      <span className="qty">
                        {item.quantity}
                      </span>


                      <button
                        onClick={() =>
                          updateQty(
                            p._id,
                            item.quantity + 1
                          )
                        }
                      >
                        +
                      </button>

                    </div>


                    <button
                      className="remove-item"
                      onClick={() =>
                        removeItem(p._id)
                      }
                    >
                      Remove
                    </button>

                  </div>


                  <div className="item-total">

                    ₹
                    {(
                      item.priceAtAdd *
                      item.quantity
                    ).toLocaleString(
                      "en-IN"
                    )}

                  </div>

                </div>

              );

            }
          )}

        </div>


        <div className="cart-summary">

          <div className="summary-row">

            <span>
              Subtotal
            </span>

            <span>
              ₹
              {cart.total.toLocaleString(
                "en-IN"
              )}
            </span>

          </div>


          <div className="summary-row">

            <span>
              Delivery
            </span>

            <span>
              Free
            </span>

          </div>


          <div className="summary-row total">

            <strong>
              Total
            </strong>

            <strong>
              ₹
              {cart.total.toLocaleString(
                "en-IN"
              )}
            </strong>

          </div>


          <button
            className="checkout-btn"
            onClick={() =>
              navigate("/checkout")
            }
          >
            Proceed to Checkout
          </button>

        </div>

      </main>

    </div>

  );

};

export default CartPage;