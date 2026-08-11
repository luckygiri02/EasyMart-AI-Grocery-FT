import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/profile.css";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Backend API URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    axios
      .get(`${API_BASE_URL}/api/auth/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => setUser(response.data))
      .catch((err) =>
        setError(
          err.response?.data?.message ||
            "Failed to load profile"
        )
      );
  }, [navigate]);

  if (!user) return <div>Loading...</div>;

  if (error) return <div>{error}</div>;

  return (
    <div className="profile-page">
      <h2>Profile</h2>

      <p>Name: {user.name}</p>

      <p>Email: {user.email}</p>

      <p>Role: {user.role}</p>

      {user.role === "vendor" && (
        <button onClick={() => navigate("/vendor")}>
          Go to Vendor Dashboard
        </button>
      )}
    </div>
  );
};

export default Profile;