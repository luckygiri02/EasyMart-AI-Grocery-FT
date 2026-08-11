import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import "../styles/UserAccount.css";

const UserAccount = () => {
  const { user, token } = useAuth();

  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Backend API URL
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/api/auth/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUserData(response.data);
      setFormData(response.data);
      setLoading(false);
    } catch (error) {
      console.error(
        "Error fetching user data:",
        error
      );

      setError("Failed to load user data");
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      address: {
        ...prev.address,
        [name]: value,
      },
    }));
  };

  const handleSave = async () => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/api/auth/profile`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUserData(response.data);
      setEditing(false);

      setMessage("Profile updated successfully");

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (error) {
      console.error(
        "Error updating profile:",
        error
      );

      setError(
        error.response?.data?.message ||
          "Failed to update profile"
      );
    }
  };

  const handleCancel = () => {
    setFormData(userData);
    setEditing(false);
    setError("");
  };

  if (loading) {
    return (
      <div>
        Loading your account information...
      </div>
    );
  }

  if (!userData) {
    return (
      <div>
        Failed to load user data
      </div>
    );
  }

  return (
    <div className="user-account-page">

      <h1>My Account</h1>

      <p>
        Manage your personal information and preferences
      </p>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="user-account-content">

        {/* PERSONAL INFORMATION */}

        <div className="account-section">

          <div className="section-header">

            <h2>
              Personal Information
            </h2>

            {!editing && (
              <button
                className="edit-btn"
                onClick={() =>
                  setEditing(true)
                }
              >
                Edit Profile
              </button>
            )}

          </div>

          <div className="form-grid">

            <div className="form-group">

              <label>
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={
                  formData.name || ""
                }
                onChange={handleInputChange}
                disabled={!editing}
              />

            </div>


            <div className="form-group">

              <label>
                Email Address
              </label>

              <input
                type="email"
                value={
                  userData.email || ""
                }
                disabled
                className="disabled-field"
              />

              <small className="field-note">
                Email cannot be changed
              </small>

            </div>


            <div className="form-group">

              <label>
                Phone Number
              </label>

              <input
                type="tel"
                value={
                  userData.phoneNumber || ""
                }
                disabled
                className="disabled-field"
              />

              <small className="field-note">
                Phone number cannot be changed
              </small>

            </div>


            <div className="form-group">

              <label>
                Alternate Phone
              </label>

              <input
                type="tel"
                name="alternatePhone"
                value={
                  formData.alternatePhone || ""
                }
                onChange={handleInputChange}
                disabled={!editing}
              />

            </div>

          </div>
        </div>


        {/* ADDRESS */}

        <div className="account-section">

          <h2>
            Address Information
          </h2>

          <div className="form-grid">

            <div className="form-group">

              <label>
                Street Address
              </label>

              <input
                type="text"
                name="street"
                value={
                  formData.address?.street || ""
                }
                onChange={handleAddressChange}
                disabled={!editing}
              />

            </div>


            <div className="form-group">

              <label>
                City
              </label>

              <input
                type="text"
                name="city"
                value={
                  formData.address?.city || ""
                }
                onChange={handleAddressChange}
                disabled={!editing}
              />

            </div>


            <div className="form-group">

              <label>
                State
              </label>

              <input
                type="text"
                name="state"
                value={
                  formData.address?.state || ""
                }
                onChange={handleAddressChange}
                disabled={!editing}
              />

            </div>


            <div className="form-group">

              <label>
                Postal Code
              </label>

              <input
                type="text"
                name="postalCode"
                value={
                  formData.address?.postalCode || ""
                }
                onChange={handleAddressChange}
                disabled={!editing}
              />

            </div>


            <div className="form-group">

              <label>
                Country
              </label>

              <input
                type="text"
                name="country"
                value={
                  formData.address?.country ||
                  "India"
                }
                onChange={handleAddressChange}
                disabled={!editing}
              />

            </div>

          </div>
        </div>


        {/* PREFERENCES */}

        <div className="account-section">

          <h2>
            Preferences
          </h2>

          <div className="form-grid">

            <div className="form-group checkbox-group">

              <label>

                <input
                  type="checkbox"
                  name="receivePromotions"
                  checked={
                    formData.preferences
                      ?.receivePromotions ||
                    false
                  }
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,

                      preferences: {
                        ...prev.preferences,

                        receivePromotions:
                          e.target.checked,
                      },
                    }))
                  }
                  disabled={!editing}
                />

                Receive promotional emails and offers

              </label>

            </div>


            <div className="form-group">

              <label>
                Preferred Delivery Time
              </label>

              <select
                name="preferredDeliveryTime"
                value={
                  formData.preferences
                    ?.preferredDeliveryTime ||
                  ""
                }
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,

                    preferences: {
                      ...prev.preferences,

                      preferredDeliveryTime:
                        e.target.value,
                    },
                  }))
                }
                disabled={!editing}
              >

                <option value="">
                  Select preferred time
                </option>

                <option value="morning">
                  Morning (9 AM - 12 PM)
                </option>

                <option value="afternoon">
                  Afternoon (12 PM - 4 PM)
                </option>

                <option value="evening">
                  Evening (4 PM - 8 PM)
                </option>

              </select>

            </div>

          </div>
        </div>


        {/* ACTION BUTTONS */}

        {editing && (
          <div className="action-buttons">

            <button
              className="save-btn"
              onClick={handleSave}
            >
              Save Changes
            </button>

            <button
              className="cancel-btn"
              onClick={handleCancel}
            >
              Cancel
            </button>

          </div>
        )}

      </div>


      {/* ACCOUNT META */}

      <div className="account-meta">

        <div className="meta-item">

          <strong>
            Account Created:
          </strong>{" "}

          {new Date(
            userData.createdAt
          ).toLocaleDateString()}

        </div>


        <div className="meta-item">

          <strong>
            Last Updated:
          </strong>{" "}

          {new Date(
            userData.updatedAt
          ).toLocaleDateString()}

        </div>


        {userData.lastLogin && (
          <div className="meta-item">

            <strong>
              Last Login:
            </strong>{" "}

            {new Date(
              userData.lastLogin
            ).toLocaleString()}

          </div>
        )}

      </div>

    </div>
  );
};

export default UserAccount;