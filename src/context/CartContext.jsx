import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const API_URL = import.meta.env.VITE_API_URL;

export const CartProvider = ({ children }) => {
  const { token } = useAuth();

  const [cart, setCart] = useState({
    items: [],
    total: 0
  });

  const [loading, setLoading] = useState(false);

  /* ============================
      FETCH CART
  ============================ */

  const fetchCart = async () => {
    if (!token) return;

    setLoading(true);

    try {
      const res = await axios.get(
        `${API_URL}/api/cart`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(res.data);

    } catch (e) {
      console.error(
        "Fetch cart failed",
        e
      );

    } finally {
      setLoading(false);
    }
  };

  /* ============================
      ADD TO CART
  ============================ */

  const addToCart = async (
    productId,
    quantity = 1
  ) => {

    try {

      const res = await axios.post(
        `${API_URL}/api/cart/add`,
        {
          productId,
          quantity
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(res.data);

      // Return response so Buy Now
      // can wait for cart update
      return res.data;

    } catch (e) {

      console.error(
        "Add to cart failed",
        e
      );

      throw e;
    }
  };

  /* ============================
      UPDATE QTY
  ============================ */

  const updateQty = async (
    productId,
    quantity
  ) => {

    try {

      const res = await axios.put(
        `${API_URL}/api/cart/update`,
        {
          productId,
          quantity
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(res.data);

      return res.data;

    } catch (e) {

      console.error(
        "Update qty failed",
        e
      );

      throw e;
    }
  };

  /* ============================
      REMOVE ITEM
  ============================ */

  const removeItem = async (
    productId
  ) => {

    try {

      const res = await axios.delete(
        `${API_URL}/api/cart/remove/${productId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(res.data);

      return res.data;

    } catch (e) {

      console.error(
        "Remove item failed",
        e
      );

      throw e;
    }
  };

  /* ============================
      CLEAR CART
  ============================ */

  const clearCart = async () => {

    try {

      const res = await axios.delete(
        `${API_URL}/api/cart/clear`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setCart(res.data);

      return res.data;

    } catch (e) {

      console.error(
        "Clear cart failed",
        e
      );

      throw e;
    }
  };

  /* ============================
      AUTO FETCH ON LOGIN
  ============================ */

  useEffect(() => {

    if (token) {
      fetchCart();
    } else {
      // Clear local cart state
      // when user logs out
      setCart({
        items: [],
        total: 0
      });
    }

  }, [token]);

  /* ============================
      PROVIDER
  ============================ */

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateQty,
        removeItem,
        clearCart,
        refetch: fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () =>
  useContext(CartContext);