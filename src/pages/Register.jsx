import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import "../styles/register.css";

const Register = () => {
  const navigate = useNavigate();

  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Backend API URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",

    // USER
    address: {
      street: "",
      city: "",
      state: "",
      postalCode: "",
    },

    // VENDOR
    storeName: "",
    storeAddress: "",
    vendorPhone: "",
  });

  // HANDLE INPUT
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleAddress = (e) => {
    setForm({
      ...form,
      address: {
        ...form.address,
        [e.target.name]: e.target.value,
      },
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      let res;

      // 🏪 VENDOR REGISTER
      if (role === "vendor") {
        res = await axios.post(
          `${API_BASE_URL}/api/vendors/register`,
          {
            name: form.name,
            email: form.email,
            phoneNumber: form.phoneNumber,
            password: form.password,
            storeName: form.storeName,
            storeAddress: form.storeAddress,
            vendorPhone: form.vendorPhone,
          }
        );

        localStorage.setItem("token", res.data.token);

        alert("🎉 Vendor Registered!");
        navigate("/vendor");

      } else {
        // 👤 USER REGISTER
        res = await axios.post(
          `${API_BASE_URL}/api/auth/register`,
          {
            name: form.name,
            email: form.email,
            phoneNumber: form.phoneNumber,
            password: form.password,

            // 🔥 SAFE ADDRESS SEND
            address: {
              street: form.address.street,
              city: form.address.city,
              state: form.address.state,
              postalCode: form.address.postalCode,
              country: "India",
            },
          }
        );

        localStorage.setItem("token", res.data.token);

        alert("🎉 User Registered!");
        navigate("/home");
      }

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        className="register-form"
      >
        <h2>
          {role === "vendor"
            ? "Create Vendor Account"
            : "Create Account"}
        </h2>

        {error && (
          <p className="error">
            {error}
          </p>
        )}

        {/* ROLE */}
        <div className="role-buttons">

          <button
            type="button"
            className={
              role === "user"
                ? "active"
                : ""
            }
            onClick={() =>
              setRole("user")
            }
          >
            👤 User
          </button>

          <button
            type="button"
            className={
              role === "vendor"
                ? "active"
                : ""
            }
            onClick={() =>
              setRole("vendor")
            }
          >
            🏪 Vendor
          </button>

        </div>

        {/* COMMON */}
        <input
          name="name"
          placeholder="Full Name"
          onChange={handleChange}
          required
        />

        <input
          name="email"
          placeholder="Email"
          onChange={handleChange}
          required
        />

        <input
          name="phoneNumber"
          placeholder="Phone Number"
          onChange={handleChange}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={handleChange}
          required
        />

        {/* USER */}
        {role === "user" && (
          <>
            <h3>Delivery Address</h3>

            <input
              name="street"
              placeholder="Street"
              onChange={handleAddress}
              required
            />

            <input
              name="city"
              placeholder="City"
              onChange={handleAddress}
              required
            />

            <input
              name="state"
              placeholder="State"
              onChange={handleAddress}
              required
            />

            <input
              name="postalCode"
              placeholder="Pincode"
              onChange={handleAddress}
              required
            />
          </>
        )}

        {/* VENDOR */}
        {role === "vendor" && (
          <>
            <h3>Store Details</h3>

            <input
              name="storeName"
              placeholder="Store Name"
              onChange={handleChange}
              required
            />

            <input
              name="storeAddress"
              placeholder="Store Address"
              onChange={handleChange}
              required
            />

            <input
              name="vendorPhone"
              placeholder="Vendor Phone"
              onChange={handleChange}
              required
            />
          </>
        )}

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Creating..."
            : "Register"}
        </button>

        <p>
          Already have account?{" "}
          <Link to="/login">
            Login
          </Link>
        </p>

      </form>
    </div>
  );
};

export default Register;