import React, { useState, useEffect } from 'react';
import PolygonDrawer from './PolygonDrawer';

/**
 * CombinationManager - Now works locally without API calls
 * Combinations are passed to parent via onChange callback
 * Parent component sends them with product add/update APIs
 */
const CombinationManager = ({ variants, combinations: initialCombinations = [], onChange }) => {
  const [combinations, setCombinations] = useState(initialCombinations);
  const [formData, setFormData] = useState({
    combination_key: '',
    polygon_shape: '',
    additional_price: 0,
    stock: 0
  });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [editingIndex, setEditingIndex] = useState(null);

  // Polygon drawer state
  const [showPolygonDrawer, setShowPolygonDrawer] = useState(false);
  const [polygonImageUrl, setPolygonImageUrl] = useState(null);

  // Sync local state with parent's initial combinations
  useEffect(() => {
    if (initialCombinations && initialCombinations.length > 0) {
      setCombinations(initialCombinations);
    }
  }, [initialCombinations]);

  // Notify parent when combinations change
  useEffect(() => {
    if (onChange) {
      onChange(combinations);
    }
  }, [combinations]);

  // Generate all possible combination keys from variants
  const generatePossibleCombinations = () => {
    if (!variants || variants.length < 2) return [];

    // Filter variants that should participate in combinations
    // Only include variants that are explicitly enabled for combinations
    const combinationVariants = variants.filter(variant => {
      return variant.enableCombinations !== false;
    });

    // Need at least 2 variants with images to create combinations
    if (combinationVariants.length < 2) return [];

    const variantOptions = combinationVariants.map(variant => ({
      name: variant.name,
      options: variant.options || []
    }));

    const possibleCombinations = [];

    function generateCombos(currentCombo, remainingVariants) {
      if (remainingVariants.length === 0) {
        // Keep original order to maintain pattern like "white-front-vertical"
        const key = currentCombo.map(c => c.toLowerCase().replace(/\s+/g, '-')).join('-');
        const display = currentCombo.join(' + ');
        possibleCombinations.push({ key, display, parts: currentCombo });
        return;
      }

      const [currentVariant, ...restVariants] = remainingVariants;

      currentVariant.options.forEach(option => {
        if (option.name && option.name.trim()) {
          generateCombos([...currentCombo, option.name], restVariants);
        }
      });
    }

    generateCombos([], variantOptions);
    return possibleCombinations;
  };

  const possibleCombinations = generatePossibleCombinations();

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle image selection
  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
    }
  };

  // Open polygon drawer
  const openPolygonDrawer = () => {
    if (!imagePreview) {
      alert('Please select an image first before drawing polygon');
      return;
    }

    setPolygonImageUrl(imagePreview);
    setShowPolygonDrawer(true);
  };

  // Save polygon from drawer
  const handlePolygonSave = (polygonJson) => {
    setFormData(prev => ({
      ...prev,
      polygon_shape: polygonJson
    }));
    setShowPolygonDrawer(false);
  };

  // Validate polygon JSON
  const validatePolygon = (polygonStr) => {
    if (!polygonStr || !polygonStr.trim()) return true;

    try {
      const polygon = JSON.parse(polygonStr);
      return Array.isArray(polygon) && polygon.length >= 3 &&
             polygon.every(point => point.x !== undefined && point.y !== undefined);
    } catch {
      return false;
    }
  };

  const isPolygonValid = validatePolygon(formData.polygon_shape);

  // Save combination locally (no API call)
  const saveCombination = () => {
    if (!formData.combination_key.trim()) {
      alert('Please enter or select a combination key');
      return;
    }

    // For new combinations, require an image. For editing, image is optional (keeps existing)
    if (!selectedImage && !imagePreview && editingIndex === null) {
      alert('Please select an image for this combination');
      return;
    }

    if (formData.polygon_shape && !isPolygonValid) {
      alert('Invalid polygon format. Please use the Polygon Drawer or clear the polygon field.');
      return;
    }

    const combinationData = {
      combination_key: formData.combination_key.toLowerCase().trim(),
      image: selectedImage, // New image file (if selected)
      image_path: editingIndex !== null ? combinations[editingIndex].image_path : null, // Keep existing path when editing
      imagePreview: imagePreview,
      polygon_shape: formData.polygon_shape || null,
      additional_price: parseFloat(formData.additional_price) || 0,
      stock: parseInt(formData.stock) || 0
    };

    if (editingIndex !== null) {
      // Update existing - preserve image_path if no new image selected
      const updated = [...combinations];
      updated[editingIndex] = combinationData;
      setCombinations(updated);
      console.log('✅ Updated combination:', combinationData);
    } else {
      // Add new
      setCombinations([...combinations, combinationData]);
      console.log('✅ Added new combination:', combinationData);
    }

    resetForm();
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      combination_key: '',
      polygon_shape: '',
      additional_price: 0,
      stock: 0
    });
    setSelectedImage(null);
    setImagePreview(null);
    setEditingIndex(null);
  };

  // Edit combination
  const editCombination = (index) => {
    const combination = combinations[index];
    setFormData({
      combination_key: combination.combination_key,
      polygon_shape: combination.polygon_shape || '',
      additional_price: combination.additional_price || 0,
      stock: combination.stock || 0
    });

    if (combination.imagePreview) {
      setImagePreview(combination.imagePreview);
      setSelectedImage(combination.image);
    }

    setEditingIndex(index);

    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete combination locally (no API call)
  const deleteCombination = (index) => {
    if (!window.confirm('Are you sure you want to delete this combination?')) {
      return;
    }

    const updated = combinations.filter((_, i) => i !== index);
    setCombinations(updated);

    if (editingIndex === index) {
      resetForm();
    }
  };

  // Get count of existing vs possible combinations
  const existingKeys = new Set(combinations.map(c => c.combination_key));
  const missingCombinations = possibleCombinations.filter(c => !existingKeys.has(c.key));

  return (
    <div className="combination-manager mt-4">
      <div className="alert alert-info mb-3">
        <i className="fas fa-info-circle me-2"></i>
        <strong>Note:</strong> Combinations will be saved when you click "Update Product" or "Add Product" button.
        No separate API calls needed!
      </div>
      <style jsx>{`
        .combination-form {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
          border: 2px solid #dee2e6;
        }

        .combination-item {
          background: white;
          border: 1px solid #dee2e6;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 12px;
          transition: box-shadow 0.2s;
        }

        .combination-item:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        }

        .combination-preview-img {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border-radius: 6px;
          border: 2px solid #dee2e6;
        }

        .combination-key-chip {
          display: inline-block;
          padding: 6px 12px;
          margin: 4px;
          background: #e9ecef;
          border-radius: 16px;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
          border: 2px solid transparent;
        }

        .combination-key-chip:hover {
          background: #007bff;
          color: white;
          transform: translateY(-2px);
        }

        .combination-key-chip.missing {
          border-color: #ffc107;
          background: #fff3cd;
        }

        .polygon-badge {
          background: linear-gradient(135deg, #28a745, #20c997);
          color: white;
          padding: 4px 10px;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .combination-stats {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 16px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
      `}</style>

      {/* Header with stats */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">
          <i className="fas fa-puzzle-piece me-2 text-primary"></i>
          Product Combinations Manager
        </h4>
      </div>

      {/* Stats */}
      <div className="combination-stats">
        <div className="row text-center">
          <div className="col-md-4">
            <h3 className="mb-0">{combinations.length}</h3>
            <small>Total Combinations</small>
          </div>
          <div className="col-md-4">
            <h3 className="mb-0">{possibleCombinations.length}</h3>
            <small>Possible Combinations</small>
          </div>
          <div className="col-md-4">
            <h3 className="mb-0">{missingCombinations.length}</h3>
            <small>Missing</small>
          </div>
        </div>
        {possibleCombinations.length === 0 && variants && variants.length > 0 && (
          <div className="mt-3 text-center">
            <small className="text-light">
              <i className="fas fa-info-circle me-1"></i>
              Combinations are only generated for variants marked "Include in combinations". Enable at least 2 variants to create combinations.
            </small>
          </div>
        )}
      </div>

      {/* Combination Form */}
      <div className="combination-form">
        <h5 className="mb-3">
          {editingIndex !== null ? (
            <>
              <i className="fas fa-edit me-2"></i>
              Edit Combination
            </>
          ) : (
            <>
              <i className="fas fa-plus-circle me-2"></i>
              Add New Combination
            </>
          )}
        </h5>

        {/* Suggested Combination Keys */}
        {possibleCombinations.length > 0 && editingIndex === null && (
          <div className="mb-4">
            <label className="form-label fw-bold">
              <i className="fas fa-lightbulb me-2 text-warning"></i>
              Quick Select Combination:
            </label>
            <div>
              {possibleCombinations.map((combo, index) => {
                const exists = existingKeys.has(combo.key);
                return (
                  <span
                    key={index}
                    className={`combination-key-chip ${!exists ? 'missing' : ''}`}
                    onClick={() => !exists && handleInputChange('combination_key', combo.key)}
                    title={exists ? 'Already exists' : `Click to use: ${combo.key}`}
                    style={{
                      cursor: exists ? 'not-allowed' : 'pointer',
                      opacity: exists ? 0.5 : 1
                    }}
                  >
                    {combo.display}
                    {!exists && <i className="fas fa-plus-circle ms-2"></i>}
                    {exists && <i className="fas fa-check-circle ms-2 text-success"></i>}
                  </span>
                );
              })}
            </div>
            <small className="text-muted mt-2 d-block">
              <i className="fas fa-info-circle me-1"></i>
              Yellow border = missing combination. Click to select it.
            </small>
          </div>
        )}

        <div className="row">
          {/* Combination Key */}
          <div className="col-md-6 mb-3">
            <label className="form-label fw-bold">
              Combination Key <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              value={formData.combination_key}
              onChange={(e) => handleInputChange('combination_key', e.target.value)}
              placeholder="e.g., black-vertical"
            />
            <small className="text-muted">
              Format: option1-option2 (lowercase, hyphen-separated)
            </small>
          </div>

          {/* Additional Price */}
          <div className="col-md-3 mb-3">
            <label className="form-label fw-bold">Additional Price (£)</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="form-control"
              value={formData.additional_price}
              onChange={(e) => handleInputChange('additional_price', e.target.value)}
            />
          </div>

          {/* Stock */}
          <div className="col-md-3 mb-3">
            <label className="form-label fw-bold">Stock</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={formData.stock}
              onChange={(e) => handleInputChange('stock', e.target.value)}
            />
          </div>
        </div>

        <div className="row">
          {/* Combination Image */}
          <div className="col-md-6 mb-3">
            <label className="form-label fw-bold">
              <i className="fas fa-image me-2"></i>
              Combination Image <span className="text-danger">*</span>
            </label>
            <input
              type="file"
              accept="image/*"
              className="form-control"
              onChange={handleImageSelect}
            />
            {imagePreview && (
              <div className="mt-2">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="combination-preview-img"
                />
              </div>
            )}
          </div>

          {/* Polygon Shape */}
          <div className="col-md-6 mb-3">
            <label className="form-label fw-bold">
              <i className="fas fa-draw-polygon me-2"></i>
              Polygon Shape
            </label>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={openPolygonDrawer}
                disabled={!imagePreview}
              >
                <i className="fas fa-pencil-alt me-2"></i>
                {formData.polygon_shape ? 'Edit Polygon' : 'Draw Polygon'}
              </button>
              {formData.polygon_shape && (
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  onClick={() => handleInputChange('polygon_shape', '')}
                >
                  <i className="fas fa-trash me-2"></i>
                  Clear
                </button>
              )}
            </div>
            {formData.polygon_shape && isPolygonValid && (
              <div className="mt-2">
                <span className="polygon-badge">
                  <i className="fas fa-check-circle me-1"></i>
                  Polygon Defined ({JSON.parse(formData.polygon_shape).length} points)
                </span>
              </div>
            )}
            {formData.polygon_shape && !isPolygonValid && (
              <div className="mt-2 text-danger">
                <small>
                  <i className="fas fa-exclamation-triangle me-1"></i>
                  Invalid polygon format
                </small>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex gap-2 mt-3">
          <button
            type="button"
            className="btn btn-primary"
            onClick={saveCombination}
            disabled={!formData.combination_key.trim() || !isPolygonValid}
          >
            <i className="fas fa-save me-2"></i>
            {editingIndex !== null ? 'Update' : 'Add'} Combination
          </button>

          {editingIndex !== null && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetForm}
            >
              <i className="fas fa-times me-2"></i>
              Cancel Edit
            </button>
          )}
        </div>
      </div>

      {/* Existing Combinations List */}
      <div className="existing-combinations">
        <h5 className="mb-3">
          <i className="fas fa-list me-2"></i>
          Combinations to Save ({combinations.length})
        </h5>

        {combinations.length === 0 ? (
          <div className="text-center py-5 bg-light rounded">
            <i className="fas fa-info-circle fa-3x text-muted mb-3"></i>
            <p className="text-muted mb-0">
              No combinations added yet. Use the form above to add combinations.
            </p>
          </div>
        ) : (
          <div className="combinations-list">
            {combinations.map((combination, index) => (
              <div key={index} className="combination-item">
                <div className="row align-items-center">
                  {/* Image Preview */}
                  <div className="col-md-2 text-center">
                    {combination.imagePreview ? (
                      <img
                        src={combination.imagePreview}
                        alt={combination.combination_key}
                        className="combination-preview-img"
                      />
                    ) : (
                      <div className="combination-preview-img d-flex align-items-center justify-content-center bg-light">
                        <i className="fas fa-image fa-2x text-muted"></i>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="col-md-7">
                    <h6 className="mb-2 text-capitalize fw-bold">
                      {combination.combination_key.replace(/-/g, ' ')}
                    </h6>
                    <div className="d-flex gap-3 flex-wrap">
                      <span className="badge bg-info">
                        <i className="fas fa-pound-sign me-1"></i>
                        +£{parseFloat(combination.additional_price || 0).toFixed(2)}
                      </span>
                      <span className="badge bg-success">
                        <i className="fas fa-boxes me-1"></i>
                        {combination.stock || 0} in stock
                      </span>
                      {combination.polygon_shape && (
                        <span className="badge bg-warning text-dark">
                          <i className="fas fa-draw-polygon me-1"></i>
                          Has Polygon
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="col-md-3 text-end">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => editCombination(index)}
                      title="Edit combination"
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => deleteCombination(index)}
                      title="Delete combination"
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Polygon Drawer Modal */}
      {showPolygonDrawer && (
        <PolygonDrawer
          imageUrl={polygonImageUrl}
          existingPolygon={formData.polygon_shape}
          onSave={handlePolygonSave}
          onClose={() => setShowPolygonDrawer(false)}
        />
      )}
    </div>
  );
};

export default CombinationManager;
