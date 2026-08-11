import React, { useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Header";
const API_URL = import.meta.env.VITE_API_URL;

const Checkout = () => {
  const { cart, loading } = useCart();
  const navigate = useNavigate();

  // States
  const [productsMap, setProductsMap] = useState({});
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  
  // --- New Address Form States ---
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    street: "",
    city: "",
    state: "",
    postalCode: "",
  });

  /* =========================
      MAP CART (FIXED)
  ========================= */
  useEffect(() => {
    if (!cart || !cart.items) return;

    const map = {};
    cart.items.forEach((item) => {
      if (!item.productId?._id) return;

      map[item.productId._id] = {
        ...item.productId,
        quantity: item.quantity,
      };
    });

    setProductsMap(map);
  }, [cart]);

  /* =========================
      LOAD ADDRESSES
  ========================= */
  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_URL}/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = Array.isArray(res.data)
        ? res.data
        : res.data.addresses || [];

      setAddresses(data);

      const def = data.find((a) => a.isDefault);
      if (def) setSelectedAddressId(def._id);
    } catch (err) {
      console.error("Failed to fetch addresses", err);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  /* =========================
      ADD NEW ADDRESS HANDLER
  ========================= */
  const handleAddNewAddress = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      // Basic validation
      if (!newAddress.street || !newAddress.city || !newAddress.state || !newAddress.postalCode) {
        alert("Please fill all fields");
        return;
      }

      const res = await axios.post(`${API_URL}/addresses`, newAddress, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Refresh list, select the new address, and close form
      await fetchAddresses();
      setSelectedAddressId(res.data._id || res.data.address?._id);
      setShowAddressForm(false);
      setNewAddress({ street: "", city: "", state: "", postalCode: "" });
      alert("Address added successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to add address");
    }
  };

  /* =========================
      TOTAL CALCULATION
  ========================= */
  const total = Object.values(productsMap).reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );

  /* =========================
      PLACE ORDER
  ========================= */
  const placeOrder = async () => {
  try {

    const selected = addresses.find(
      (a) => a._id === selectedAddressId
    );

    if (!selected) {
      alert("Select or Add an address first");
      return;
    }

    const payload = {
      products: Object.values(productsMap).map((p) => ({
        productId: p._id,
        quantity: p.quantity,
      })),

      paymentMethod: "upi",

      shippingAddress: {
        street: selected.street,
        city: selected.city,
        state: selected.state,
        zipCode: selected.postalCode,
      },
    };

    const token =
      localStorage.getItem("token");

    const res = await axios.post(
      `${API_URL}/orders`,
      payload,
      {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      }
    );

    console.log("FULL RESPONSE:", res.data);

    // 🔥 FIXED
    navigate(
      `/payment/${res.data.order._id}`
    );

  } catch (err) {

    console.error(err);

    alert("Order failed");
  }
};

  if (loading) {
    return <div style={{ padding: "40px" }}>Loading cart...</div>;
  }

  return (
    <>
      <Navbar />

      <div style={{ maxWidth: "900px", margin: "auto", padding: "20px", fontFamily: 'sans-serif' }}>
        <h2 style={{ color: "#2b3674" }}>Checkout</h2>

        {/* ORDER ITEMS SECTION */}
        <div
          style={{
            background: "#fff",
            padding: "20px",
            borderRadius: "16px",
            boxShadow: "0px 4px 12px rgba(0,0,0,0.05)",
            marginBottom: "30px"
          }}
        >
          <h3 style={{ marginTop: 0 }}>Order Summary</h3>
          {Object.values(productsMap).length === 0 ? (
            <p>Your cart is empty</p>
          ) : (
            Object.values(productsMap).map((p) => (
              <div
                key={p._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                  borderBottom: "1px solid #eee",
                  paddingBottom: "12px"
                }}
              >
                <div style={{ display: "flex", gap: "12px" }}>
                  <img
                    src={p.images?.length 
                      ? `http://localhost:5000/api/products/image/${p.images[0]}`
                      : "/no-image.png"
                    }
                    alt={p.name}
                    style={{ width: "70px", height: "70px", borderRadius: "10px", objectFit: "cover" }}
                  />
                  <div>
                    <h4 style={{ margin: 0 }}>{p.name}</h4>
                    <p style={{ margin: "4px 0", color: "#666", fontSize: "14px" }}>
                      ₹{p.price} × {p.quantity}
                    </p>
                    <p style={{ margin: 0, fontSize: "12px", color: "green" }}>
                      🏪 {p.vendorDetails?.storeName || p.vendorDetails?.name || "Vendor"}
                    </p>
                  </div>
                </div>
                <strong>₹{p.price * p.quantity}</strong>
              </div>
            ))
          )}
          <div style={{ textAlign: "right", marginTop: "10px" }}>
            <h3>Total: <span style={{ color: "green" }}>₹{total}</span></h3>
          </div>
        </div>

        {/* ADDRESS SECTION */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px" }}>
          <h3>Delivery Address</h3>
          <button 
            onClick={() => setShowAddressForm(!showAddressForm)}
            style={{ 
              background: showAddressForm ? "#666" : "green", 
              color: "#fff", 
              border: "none", 
              padding: "8px 15px", 
              borderRadius: "8px", 
              cursor: "pointer" 
            }}
          >
            {showAddressForm ? "Cancel" : "+ Add New Address"}
          </button>
        </div>

        {/* NEW ADDRESS FORM */}
        {showAddressForm && (
          <form 
            onSubmit={handleAddNewAddress}
            style={{ 
              background: "#f9f9f9", 
              padding: "20px", 
              borderRadius: "12px", 
              margin: "15px 0", 
              border: "1px dashed green",
              display: "grid",
              gap: "10px"
            }}
          >
            <input 
              type="text" 
              placeholder="Street / House No." 
              value={newAddress.street}
              onChange={(e) => setNewAddress({...newAddress, street: e.target.value})}
              style={inputStyle}
            />
            <div style={{ display: "flex", gap: "10px" }}>
              <input 
                type="text" 
                placeholder="City" 
                value={newAddress.city}
                onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                style={{ ...inputStyle, flex: 1 }}
              />
              <input 
                type="text" 
                placeholder="State" 
                value={newAddress.state}
                onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                style={{ ...inputStyle, flex: 1 }}
              />
            </div>
            <input 
              type="text" 
              placeholder="Pincode / Zip Code" 
              value={newAddress.postalCode}
              onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
              style={inputStyle}
            />
            <button type="submit" style={{ background: "green", color: "#fff", border: "none", padding: "10px", borderRadius: "8px", cursor: "pointer", fontWeight: "bold" }}>
              Save Address
            </button>
          </form>
        )}

        {/* SAVED ADDRESS LIST */}
        <div style={{ marginTop: "15px" }}>
          {addresses.length === 0 && !showAddressForm && <p style={{ color: "#888" }}>No saved addresses. Please add one above.</p>}
          {addresses.map((addr) => (
            <div
              key={addr._id}
              onClick={() => setSelectedAddressId(addr._id)}
              style={{
                padding: "15px",
                border: selectedAddressId === addr._id ? "2px solid green" : "1px solid #ddd",
                borderRadius: "12px",
                marginBottom: "10px",
                cursor: "pointer",
                background: selectedAddressId === addr._id ? "#f0fff4" : "#fff",
                transition: "0.2s"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{addr.street}</strong>
                {selectedAddressId === addr._id && <span style={{ color: "green", fontSize: "12px" }}>● Selected</span>}
              </div>
              <p style={{ margin: "5px 0 0 0", color: "#555" }}>
                {addr.city}, {addr.state} - {addr.postalCode}
              </p>
            </div>
          ))}
        </div>

        {/* PROCEED BUTTON */}
        <button
          onClick={placeOrder}
          disabled={Object.values(productsMap).length === 0 || !selectedAddressId}
          style={{
            marginTop: "30px",
            width: "100%",
            padding: "18px",
            background: (Object.values(productsMap).length === 0 || !selectedAddressId) ? "#ccc" : "green",
            color: "#fff",
            border: "none",
            borderRadius: "12px",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: "pointer",
            boxShadow: "0px 4px 15px rgba(0, 128, 0, 0.2)"
          }}
        >
          Place Order & Proceed to Payment
        </button>
      </div>
    </>
  );
};

// Reusable style for inputs
const inputStyle = {
  padding: "12px",
  border: "1px solid #ccc",
  borderRadius: "8px",
  outline: "none",
  fontSize: "14px"
};

export default Checkout;