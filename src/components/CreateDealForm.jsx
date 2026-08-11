import React, { useState, useEffect } from 'react';
import '../styles/dealForm.css';

const API_URL = import.meta.env.VITE_API_URL;

const CreateDealForm = ({
  token,
  categories,
  editingDeal,
  onClose,
  onSuccess
}) => {

  const initialForm = {
    name: '',
    description: '',
    dealType: 'percentage_discount',
    value: '',
    startDate: '',
    endDate: '',
    applyScope: 'ALL', // ALL | CATEGORY
    categories: []
  };

  const [formData, setFormData] = useState(initialForm);

  // Prefill when editing
  useEffect(() => {
    if (editingDeal) {
      setFormData({
        name: editingDeal.name || '',
        description: editingDeal.description || '',
        dealType: editingDeal.dealType,
        value: editingDeal.value || '',
        startDate: editingDeal.startDate
          ? editingDeal.startDate.split('T')[0]
          : '',
        endDate: editingDeal.endDate
          ? editingDeal.endDate.split('T')[0]
          : '',
        applyScope: editingDeal.applyToAllProducts
          ? 'ALL'
          : 'CATEGORY',
        categories:
          editingDeal.categories?.map(c => c._id || c) || []
      });
    } else {
      setFormData(initialForm);
    }
  }, [editingDeal]);

  const toggleCategory = (id) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.includes(id)
        ? prev.categories.filter(c => c !== id)
        : [...prev.categories, id]
    }));
  };

  const submit = async (e) => {
    e.preventDefault();

    if (
      formData.applyScope === 'CATEGORY' &&
      formData.categories.length === 0
    ) {
      alert('Please select at least one category');
      return;
    }

    const payload = {
      name: formData.name,
      description: formData.description,
      dealType: formData.dealType,
      value: Number(formData.value),
      startDate: formData.startDate,
      endDate: formData.endDate,
      applyToAllProducts: formData.applyScope === 'ALL',
      categories:
        formData.applyScope === 'CATEGORY'
          ? formData.categories
          : []
    };

    const url = editingDeal
      ? `${API_URL}/api/deals/${editingDeal._id}`
      : `${API_URL}/api/deals`;

    const method = editingDeal ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
          errorData.message ||
          `Failed to ${editingDeal ? 'update' : 'create'} deal`
        );
      }

      onSuccess();
      onClose();

    } catch (error) {
      console.error('Deal submission error:', error);
      alert(error.message || 'Something went wrong');
    }
  };

  return (
    <div className="deal-modal-overlay">
      <div className="deal-modal">

        <form onSubmit={submit}>

          <h2>
            {editingDeal ? 'Edit Deal' : 'Create Deal'}
          </h2>

          <label>Deal Name</label>

          <input
            value={formData.name}
            onChange={e =>
              setFormData({
                ...formData,
                name: e.target.value
              })
            }
            required
          />

          <label>Description</label>

          <textarea
            value={formData.description}
            onChange={e =>
              setFormData({
                ...formData,
                description: e.target.value
              })
            }
          />

          <label>Deal Type</label>

          <select
            value={formData.dealType}
            onChange={e =>
              setFormData({
                ...formData,
                dealType: e.target.value
              })
            }
          >
            <option value="percentage_discount">
              Percentage Discount
            </option>

            <option value="fixed_discount">
              Fixed Discount
            </option>
          </select>

          <label>Discount Value</label>

          <input
            type="number"
            value={formData.value}
            onChange={e =>
              setFormData({
                ...formData,
                value: e.target.value
              })
            }
            required
          />

          <label>Apply Deal To</label>

          <div className="radio-group">

            <label>
              <input
                type="radio"
                checked={formData.applyScope === 'ALL'}
                onChange={() =>
                  setFormData({
                    ...formData,
                    applyScope: 'ALL',
                    categories: []
                  })
                }
              />

              All Products
            </label>

            <label>
              <input
                type="radio"
                checked={formData.applyScope === 'CATEGORY'}
                onChange={() =>
                  setFormData({
                    ...formData,
                    applyScope: 'CATEGORY'
                  })
                }
              />

              Selected Categories
            </label>

          </div>

          {formData.applyScope === 'CATEGORY' && (
            <div className="scroll-box">

              {categories.map(cat => (
                <label key={cat._id}>

                  <input
                    type="checkbox"
                    checked={formData.categories.includes(cat._id)}
                    onChange={() =>
                      toggleCategory(cat._id)
                    }
                  />

                  {cat.name}

                </label>
              ))}

            </div>
          )}

          <label>Start Date</label>

          <input
            type="date"
            value={formData.startDate}
            onChange={e =>
              setFormData({
                ...formData,
                startDate: e.target.value
              })
            }
            required
          />

          <label>End Date</label>

          <input
            type="date"
            value={formData.endDate}
            onChange={e =>
              setFormData({
                ...formData,
                endDate: e.target.value
              })
            }
            required
          />

          <div className="form-actions">

            <button type="submit">
              {editingDeal
                ? 'Update Deal'
                : 'Create Deal'}
            </button>

            <button
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>

          </div>

        </form>

      </div>
    </div>
  );
};

export default CreateDealForm;