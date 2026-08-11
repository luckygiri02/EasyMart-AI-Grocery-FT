import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import "../../styles/productForm.css";
const API_URL = import.meta.env.VITE_API_URL;

const ProductForm = ({ product, onSubmit, onClose, apiError }) => {
  const { user, token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [deals, setDeals] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    images: [],
    categoryId: "",
    brandId: "",
    brandName: "",
    categoryName: "",
    vendorId: "",
    stock: "",
    unit: "kg",
    weight: "",
    nutritionalInfo: { calories: "", protein: "", carbs: "", fat: "" },
    expirationDate: "",
    tags: [],
    isActive: true,
    deals: [],
  });
  const [tagInput, setTagInput] = useState("");
  const [submitError, setSubmitError] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [existingImages, setExistingImages] = useState([]);
  const submittedRef = useRef(false);
  const submitCountRef = useRef(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!token) {
          throw new Error("No authentication token found");
        }

        setIsLoading(true);
        const [catResponse, brandResponse, dealsResponse] = await Promise.all([
          fetch(`${API_URL}/api/categories`, {
            headers: { Authorization: `Bearer ${token}` },
          }),

          fetch(`${API_URL}/api/brands`, {
            headers: { Authorization: `Bearer ${token}` },
          }),

          fetch(`${API_URL}/api/deals`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!catResponse.ok) throw new Error("Failed to fetch categories");
        if (!brandResponse.ok) throw new Error("Failed to fetch brands");

        const catData = await catResponse.json();
        const brandData = await brandResponse.json();
        setCategories(catData);
        setBrands(brandData);

        if (dealsResponse.ok) {
          const dealsData = await dealsResponse.json();
          setDeals(dealsData);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setSubmitError(error.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const showOtherCategory = formData.categoryId === "new";
  const showOtherBrand = formData.brandId === "new";

  useEffect(() => {
    if (product && categories.length > 0 && brands.length > 0) {
      setExistingImages(product.images || []);
      setFormData({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        images: product.images || [],
        categoryId: product.categoryId || "",
        brandId: product.brandId || "",
        brandName: "",
        categoryName: "",
        vendorId: product.vendorId || user?.id || "",
        stock: product.stock || "",
        unit: product.unit || "kg",
        weight: product.weight || "",
        nutritionalInfo: {
          calories: product.nutritionalInfo?.calories || "",
          protein: product.nutritionalInfo?.protein || "",
          carbs: product.nutritionalInfo?.carbs || "",
          fat: product.nutritionalInfo?.fat || "",
        },
        expirationDate: product.expirationDate
          ? new Date(product.expirationDate).toISOString().split("T")[0]
          : "",
        tags: product.tags || [],
        isActive: product.isActive !== undefined ? product.isActive : true,
        deals: product.deals || [],
      });
    } else if (!product && categories.length > 0) {
      setFormData((prev) => ({
        ...prev,
        categoryId: categories[0]?._id || "",
        vendorId: user?.id || "",
        deals: [],
      }));
    }
  }, [product, categories, brands, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      if (name === "categoryId" && value !== "new") newData.categoryName = "";
      if (name === "brandId" && value !== "new") newData.brandName = "";
      return newData;
    });
  };

  const handleManualEntryChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNutritionalChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      nutritionalInfo: { ...prev.nutritionalInfo, [name]: value },
    }));
  };

  const handleDealChange = (dealId) => {
    setFormData((prev) => {
      const currentDeals = prev.deals || [];
      if (currentDeals.includes(dealId)) {
        return {
          ...prev,
          deals: currentDeals.filter((id) => id !== dealId),
        };
      } else {
        return {
          ...prev,
          deals: [...currentDeals, dealId],
        };
      }
    });
  };

  const handleImageChange = (index, event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        setSubmitError("Please select an image file (JPEG, PNG, etc.)");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setSubmitError("Image size should be less than 5MB");
        return;
      }
      const newFiles = [...imageFiles];
      if (index >= newFiles.length) {
        newFiles.push(file);
      } else {
        newFiles[index] = file;
      }
      setImageFiles(newFiles);
      setSubmitError(null);
    }
  };

  const addImageField = () => {
    setImageFiles((prev) => [...prev, null]);
  };

  const removeImageField = (index) => {
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (imageId) => {
    setExistingImages((prev) => prev.filter((id) => id !== imageId));
  };

  const handleTagInput = (e) => {
    setTagInput(e.target.value);
  };

  const addTag = () => {
    if (token && tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const removeTag = (tag) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const uploadImageToServer = async (file) => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch(`${API_URL}/api/products/upload-image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Image upload failed");
      }

      const result = await response.json();
      return result.id;
    } catch (error) {
      console.error("Error uploading image:", error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isUploading || submittedRef.current) {
      console.log("Submission prevented: already in progress or disabled");
      return;
    }

    submitCountRef.current += 1;
    submittedRef.current = true;
    setIsUploading(true);
    setSubmitError(null);

    try {
      if (
        !formData.name ||
        !formData.price ||
        (!formData.categoryId && !formData.categoryName) ||
        !formData.stock ||
        !formData.unit
      ) {
        throw new Error("Please fill in all required fields");
      }

      let cleanedFormData = {
        ...formData,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0,
        weight: parseFloat(formData.weight) || 0,
        nutritionalInfo: {
          calories: parseFloat(formData.nutritionalInfo.calories) || 0,
          protein: parseFloat(formData.nutritionalInfo.protein) || 0,
          carbs: parseFloat(formData.nutritionalInfo.carbs) || 0,
          fat: parseFloat(formData.nutritionalInfo.fat) || 0,
        },
        expirationDate: formData.expirationDate || undefined,
        vendorId: user?.id || "",
        deals: formData.deals || [],
      };

      if (showOtherCategory && cleanedFormData.categoryName.trim()) {
        cleanedFormData.newCategory = cleanedFormData.categoryName.trim();
        cleanedFormData.categoryId = undefined;
      }
      if (showOtherBrand && cleanedFormData.brandName.trim()) {
        cleanedFormData.newBrand = cleanedFormData.brandName.trim();
        cleanedFormData.brandId = undefined;
      }

      delete cleanedFormData.categoryName;
      delete cleanedFormData.brandName;

      const newImageIds = [];
      for (const file of imageFiles) {
        if (file) {
          const imageId = await uploadImageToServer(file);
          newImageIds.push(imageId);
        }
      }

      cleanedFormData.images = [...existingImages, ...newImageIds];

      const url = product
        ? `${API_URL}/api/products/${product._id}`
        : `${API_URL}/api/products`;
      const method = product ? "PUT" : "POST";

      const requestId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          "X-Request-Id": requestId,
        },
        body: JSON.stringify(cleanedFormData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save product");
      }

      const result = await response.json();
      onSubmit(result);
      onClose();
    } catch (error) {
      console.error("Submission error:", error);
      setSubmitError(error.message);
    } finally {
      setIsUploading(false);
      submittedRef.current = false;
    }
  };

 const getImageUrl = (imageId) => {
  return `${API_URL}/api/products/image/${imageId}`;
};

  const getDealDescription = (deal) => {
    switch (deal.dealType) {
      case "percentage_discount":
        return `${deal.value}% off`;
      case "fixed_discount":
        return `₹${deal.value} off`;
      case "buy_x_get_y":
        return `Buy ${deal.buyQuantity} get ${deal.getQuantity} free`;
      case "combo_offer":
        return `Combo offer (${deal.comboProducts?.length || 0} products)`;
      case "free_shipping":
        return "Free shipping";
      case "bundle_offer":
        return "Bundle offer";
      default:
        return deal.name;
    }
  };

  if (isLoading) {
    return (
      <div className="modal-overlay">
        <div className="modal-card">
          <div className="loading-container">
            <p>Loading form data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h2 className="form-title">
            {product ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            className="close-button"
            onClick={onClose}
            disabled={isUploading}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Product Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="form-input"
              disabled={isUploading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-input"
              rows="4"
              disabled={isUploading}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className="form-input"
                disabled={isUploading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Stock Quantity *</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                required
                min="0"
                className="form-input"
                disabled={isUploading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Category *</label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              className="form-input"
              disabled={isUploading}
            >
              <option value="">Select a category</option>
              {categories?.length > 0 ? (
                categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))
              ) : (
                <option value="new">Create New Category</option>
              )}
              <option value="new">Create New Category</option>
            </select>
            {showOtherCategory && (
              <input
                type="text"
                name="categoryName"
                value={formData.categoryName}
                onChange={handleManualEntryChange}
                placeholder="Enter new category name"
                className="form-input"
                required
                disabled={isUploading}
              />
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Brand</label>
            <select
              name="brandId"
              value={formData.brandId}
              onChange={handleChange}
              className="form-input"
              disabled={isUploading}
            >
              <option value="">Select existing brand (optional)</option>
              {brands?.length > 0 ? (
                brands.map((brand) => (
                  <option key={brand._id} value={brand._id}>
                    {brand.name}
                  </option>
                ))
              ) : (
                <option value="new">Create New Brand</option>
              )}
              <option value="new">Create New Brand</option>
            </select>
            {showOtherBrand && (
              <input
                type="text"
                name="brandName"
                value={formData.brandName}
                onChange={handleManualEntryChange}
                placeholder="Enter new brand name"
                className="form-input"
                disabled={isUploading}
              />
            )}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Unit *</label>
              <select
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                required
                className="form-input"
                disabled={isUploading}
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="g">Gram (g)</option>
                <option value="liter">Liter</option>
                <option value="ml">Milliliter (ml)</option>
                <option value="piece">Piece</option>
                <option value="pack">Pack</option>
                <option value="dozen">Dozen</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Weight (in selected unit)</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="form-input"
                disabled={isUploading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Nutritional Information</label>
            <div className="nutritional-grid">
              <input
                type="number"
                name="calories"
                value={formData.nutritionalInfo.calories}
                onChange={handleNutritionalChange}
                placeholder="Calories"
                className="form-input"
                disabled={isUploading}
              />
              <input
                type="number"
                name="protein"
                value={formData.nutritionalInfo.protein}
                onChange={handleNutritionalChange}
                placeholder="Protein (g)"
                className="form-input"
                disabled={isUploading}
              />
              <input
                type="number"
                name="carbs"
                value={formData.nutritionalInfo.carbs}
                onChange={handleNutritionalChange}
                placeholder="Carbs (g)"
                className="form-input"
                disabled={isUploading}
              />
              <input
                type="number"
                name="fat"
                value={formData.nutritionalInfo.fat}
                onChange={handleNutritionalChange}
                placeholder="Fat (g)"
                className="form-input"
                disabled={isUploading}
              />
            </div>
            <div className="nutritional-hint">
              (Enter values in grams or units)
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Expiration Date</label>
            <input
              type="date"
              name="expirationDate"
              value={formData.expirationDate}
              onChange={handleChange}
              className="form-input"
              disabled={isUploading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <div className="tag-input">
              <input
                type="text"
                value={tagInput}
                onChange={handleTagInput}
                placeholder="Add a tag"
                className="form-input"
                disabled={isUploading}
              />
              <button
                type="button"
                onClick={addTag}
                className="tag-add-btn"
                disabled={isUploading}
              >
                Add
              </button>
            </div>
            <div className="tag-list">
              {formData.tags.map((tag) => (
                <span key={tag} className="tag-item">
                  {tag}
                  <span
                    className="tag-remove"
                    onClick={() => !isUploading && removeTag(tag)}
                  >
                    ×
                  </span>
                </span>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Apply Deals & Offers</label>
            <div className="deals-container">
              {deals.length > 0 ? (
                deals.map((deal) => (
                  <div key={deal._id} className="deal-checkbox">
                    <label>
                      <input
                        type="checkbox"
                        checked={formData.deals?.includes(deal._id) || false}
                        onChange={() => handleDealChange(deal._id)}
                        disabled={isUploading}
                      />
                      <span className="deal-info">
                        <strong>{deal.name}</strong> -{" "}
                        {getDealDescription(deal)}
                        {deal.endDate && (
                          <span className="deal-date">
                            (Valid until:{" "}
                            {new Date(deal.endDate).toLocaleDateString()})
                          </span>
                        )}
                      </span>
                    </label>
                  </div>
                ))
              ) : (
                <p className="no-deals-message">
                  No deals available. Create deals in the Deals Management
                  section.
                </p>
              )}
            </div>
          </div>

          <div className="form-group">
            <div className="checkbox-group">
              <label className="checkbox-label">Product is Active</label>
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    isActive: e.target.checked,
                  }))
                }
                className="custom-checkbox"
                disabled={isUploading}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Images</label>

            {existingImages.length > 0 && (
              <div className="existing-images">
                <h4>Existing Images</h4>
                <div className="existing-images-grid">
                  {existingImages.map((imageId, index) => (
                    <div key={index} className="existing-image-item">
                      <img
                        src={getImageUrl(imageId)}
                        alt={`Product ${index + 1}`}
                        className="preview-img"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/150?text=Image+Error";
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(imageId)}
                        className="remove-btn"
                        disabled={isUploading}
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="new-images">
              <h4>Add New Images</h4>
              {imageFiles.map((file, index) => (
                <div key={index} className="image-row">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(index, e)}
                    className="form-input"
                    disabled={isUploading}
                  />
                  {file && (
                    <div className="image-preview">
                      <img
                        src={URL.createObjectURL(file)}
                        alt="Preview"
                        className="preview-img"
                      />
                    </div>
                  )}
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => removeImageField(index)}
                      className="remove-btn"
                      disabled={isUploading}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addImageField}
                className="add-btn"
                disabled={isUploading}
              >
                Add Image
              </button>
            </div>
          </div>

          {submitError && <div className="error-message">{submitError}</div>}
          {apiError && <div className="error-message">{apiError}</div>}

          <div className="action-buttons">
            <button
              type="button"
              onClick={onClose}
              className="cancel-btn"
              disabled={isUploading}
            >
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={isUploading}>
              {isUploading
                ? "Uploading..."
                : product
                  ? "Update Product"
                  : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
