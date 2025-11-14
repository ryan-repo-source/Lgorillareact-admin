import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';
import PolygonDrawer from '../components/PolygonDrawer';
import CombinationManager from '../components/CombinationManager';

const AddProduct = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        category_id: '',
        selling_price: '',
        cut_price: '',
        slug: '',
        short_details: '',
        description: '',
        additional_info: '',
        stock: '',
        sku: '',
        is_active: true,
        ask_image: false,
        image: null,  // main image
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [additionalImages, setAdditionalImages] = useState([]);
    const [additionalPreviews, setAdditionalPreviews] = useState([]);

    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [slugTouched, setSlugTouched] = useState(false);

    // Field-specific error handling
    const [fieldErrors, setFieldErrors] = useState({
        sku: '',
        slug: '',
    });

    // Variant Management State
    const [variants, setVariants] = useState([]);
    
    // Polygon drawing state
    const [showPolygonDrawer, setShowPolygonDrawer] = useState(false);
    const [currentPolygonOption, setCurrentPolygonOption] = useState(null);

    // Combination state
    const [combinations, setCombinations] = useState([]);

    const toSimpleSlug = (s = '') =>
        s.toString()
            .normalize('NFKD')                // split accents
            .replace(/[\u0300-\u036f]/g, '')  // remove diacritics
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')     // keep letters, numbers, spaces, dashes
            .trim()
            .replace(/\s+/g, '-')             // spaces → single dash
            .replace(/-+/g, '-');


    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await api.get('/category/get-categories', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                });
                setCategories(response.data?.data || []);
            } catch (error) {
                console.error('Failed to fetch categories:', error);
            }
        };
        fetchCategories();
    }, []);


    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Clear field-specific error when user types
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: '' }));
        }

        // keep slug auto-syncing with name until the slug is manually touched
        if (name === 'name') {
            setFormData(prev => {
                const next = { ...prev, name: value };
                if (!slugTouched) next.slug = toSimpleSlug(value);
                return next;
            });
            return;
        }

        if (name === 'slug') {
            setSlugTouched(true); // user started editing slug
            setFormData(prev => ({ ...prev, slug: toSimpleSlug(value) }));
            return;
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };


    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, image: file }));
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleAdditionalImagesChange = (e) => {
        const files = Array.from(e.target.files);
        setAdditionalImages(files);
        const previews = files.map(file => URL.createObjectURL(file));
        setAdditionalPreviews(previews);
    };

    // Variant Management Functions
    const addVariant = () => {
        setVariants([...variants, {
            id: Date.now(),
            name: '',
            enableCombinations: false,
            options: [{ id: Date.now(), name: '', price: '0', stock: '', image: null, imagePreview: null, polygon_shape: null }]
        }]);
    };

    const removeVariant = (variantId) => {
        setVariants(variants.filter(v => v.id !== variantId));
    };

    const updateVariantName = (variantId, name) => {
        setVariants(variants.map(v =>
            v.id === variantId ? { ...v, name } : v
        ));
    };

    const addVariantOption = (variantId) => {
        setVariants(variants.map(v =>
            v.id === variantId
                ? { ...v, options: [...v.options, { id: Date.now(), name: '', price: '0', stock: '', image: null, imagePreview: null, polygon_shape: null }] }
                : v
        ));
    };

    const removeVariantOption = (variantId, optionId) => {
        setVariants(variants.map(v =>
            v.id === variantId
                ? { ...v, options: v.options.filter(o => o.id !== optionId) }
                : v
        ));
    };

    const updateVariantOption = (variantId, optionId, field, value) => {
        setVariants(variants.map(v =>
            v.id === variantId
                ? {
                    ...v,
                    options: v.options.map(o =>
                        o.id === optionId ? { ...o, [field]: value } : o
                    )
                }
                : v
        ));
    };

    // Handle variant image upload
    const handleVariantImageChange = (variantId, optionId, e) => {
        const file = e.target.files[0];
        if (file) {
            setVariants(variants.map(v =>
                v.id === variantId
                    ? {
                        ...v,
                        options: v.options.map(o =>
                            o.id === optionId
                                ? { ...o, image: file, imagePreview: URL.createObjectURL(file), polygon_shape: null }
                                : o
                        )
                    }
                    : v
            ));
        }
    };

    // Remove variant image
    const removeVariantImage = (variantId, optionId) => {
        setVariants(variants.map(v =>
            v.id === variantId
                ? {
                    ...v,
                    options: v.options.map(o =>
                        o.id === optionId
                            ? { ...o, image: null, imagePreview: null, polygon_shape: null }
                            : o
                    )
                }
                : v
        ));
    };

    // Open polygon drawer
    const openPolygonDrawer = (variantId, optionId) => {
        const variant = variants.find(v => v.id === variantId);
        const option = variant?.options.find(o => o.id === optionId);
        
        if (!option || !option.imagePreview) {
            alert('Please upload an image first before drawing polygon');
            return;
        }
        
        setCurrentPolygonOption({ variantId, optionId, option });
        setShowPolygonDrawer(true);
    };

    // Save polygon shape
    const savePolygonShape = (polygonData) => {
        if (!currentPolygonOption) return;
        
        const { variantId, optionId } = currentPolygonOption;
        
        setVariants(variants.map(v =>
            v.id === variantId
                ? {
                    ...v,
                    options: v.options.map(o =>
                        o.id === optionId
                            ? { ...o, polygon_shape: polygonData }
                            : o
                    )
                }
                : v
        ));
        
        setShowPolygonDrawer(false);
        setCurrentPolygonOption(null);
    };

    // Close polygon drawer
    const closePolygonDrawer = () => {
        setShowPolygonDrawer(false);
        setCurrentPolygonOption(null);
    };

    // Check if polygon is required
    const isPolygonRequired = (option) => {
        return formData.ask_image && option.imagePreview;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');
        setFieldErrors({ sku: '', slug: '' }); // Clear previous field errors

        // Polygon validation removed - now optional

        const data = new FormData();

        // Append all the form data
        for (const key in formData) {
            if (formData[key] !== null) {
                // If is_active, convert to 1/0
                if (key === 'is_active' || key === 'ask_image') {
                    data.append(key, formData[key] ? 1 : 0);
                } else {
                    data.append(key, formData[key]);
                }
            }
        }

        // Append additional images (they use name "additionalImages")
        additionalImages.forEach((file, index) => {
            data.append('additionalImages', file);
        });

        // Process and append variants data
        if (variants.length > 0) {
            const processedVariants = variants.map((variant, variantIndex) => ({
                ...variant,
                tempId: variantIndex,
                options: variant.options.map((option, optionIndex) => {
                    const processedOption = {
                        ...option,
                        tempId: optionIndex
                    };
                    
                    // Remove image and imagePreview from the JSON data (we'll handle files separately)
                    delete processedOption.image;
                    delete processedOption.imagePreview;
                    
                    return processedOption;
                })
            }));

            data.append('variants', JSON.stringify(processedVariants));

            // Append variant images with predictable field names
            variants.forEach((variant, variantIndex) => {
                variant.options.forEach((option, optionIndex) => {
                    if (option.image) {
                        const fieldName = `variant_${variantIndex}_option_${optionIndex}`;
                        data.append(fieldName, option.image);
                    }
                });
            });
        }

        // Process and append combinations
        if (combinations.length > 0) {
            const processedCombinations = combinations.map((combo, index) => ({
                combination_key: combo.combination_key,
                image_path: combo.image_path || null,
                polygon_shape: combo.polygon_shape || null,
                additional_price: combo.additional_price || 0,
                stock: combo.stock || 0,
                tempId: index
            }));

            data.append('combinations', JSON.stringify(processedCombinations));

            // Append combination images
            combinations.forEach((combo, index) => {
                if (combo.image) {
                    const fieldName = `combination_${index}`;
                    data.append(fieldName, combo.image);
                }
            });
        } else {
            data.append('combinations', JSON.stringify([]));
        }

        try {
            const response = await api.post('/product/add-product', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 201) {
                setSuccessMessage(response.data?.message || 'Product added successfully.');
                setTimeout(() => navigate('/admin/products'), 1000);
            } else {
                setErrorMessage(response.data?.message || 'Something went wrong.');
            }
        } catch (error) {
            console.error('Error adding product:', error);

            // Handle duplicate entry errors (409 Conflict)
            if (error.response && error.response.status === 409) {
                const errorData = error.response.data;

                if (errorData.field === 'sku') {
                    setFieldErrors(prev => ({ ...prev, sku: errorData.message }));
                    setErrorMessage('SKU already exists. Please use a different SKU.');
                    // Scroll to SKU field
                    document.querySelector('input[name="sku"]')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                } else if (errorData.field === 'slug') {
                    setFieldErrors(prev => ({ ...prev, slug: errorData.message }));
                    setErrorMessage('Slug already exists. Please use a different slug.');
                    // Scroll to slug field
                    document.querySelector('input[name="slug"]')?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'center'
                    });
                } else {
                    setErrorMessage(errorData.message || 'Duplicate entry found. Please check SKU and slug.');
                }
            }
            // Handle validation errors (422 Unprocessable Entity)
            else if (error.response && error.response.status === 422) {
                const errorData = error.response.data;
                setErrorMessage(errorData.message || 'Validation error. Please check your input.');

                // If backend sends field-specific errors
                if (errorData.errors) {
                    const newFieldErrors = {};
                    Object.keys(errorData.errors).forEach(field => {
                        if (field === 'sku' || field === 'slug') {
                            newFieldErrors[field] = errorData.errors[field][0] || errorData.errors[field];
                        }
                    });
                    setFieldErrors(prev => ({ ...prev, ...newFieldErrors }));
                }
            }
            // Handle other errors
            else {
                setErrorMessage(
                    error.response?.data?.message ||
                    'An error occurred while adding the product. Please try again.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New Product</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/products" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleSubmit} encType="multipart/form-data">
                <div className="row">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Product Details</h4>

                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Category</label>
                                    <select
                                        name="category_id"
                                        value={formData.category_id}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        required
                                    >
                                        <option value="">-- Select Category --</option>
                                        {categories.map(cat => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Slug</label>
                                    <input
                                        type="text"
                                        name="slug"
                                        value={formData.slug}
                                        onChange={handleInputChange}
                                        onFocus={() => setSlugTouched(true)}
                                        onBlur={(e) =>
                                            setFormData(p => ({ ...p, slug: toSimpleSlug(p.slug) }))
                                        }
                                        className={`form-control ${fieldErrors.slug ? 'is-invalid' : ''}`}
                                        required
                                    />
                                    {fieldErrors.slug && (
                                        <div className="invalid-feedback d-block">
                                            {fieldErrors.slug}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Selling Price</label>
                                    <input
                                        type="number"
                                        name="selling_price"
                                        value={formData.selling_price}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        step="0.01"
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Cut Price</label>
                                    <input
                                        type="number"
                                        name="cut_price"
                                        value={formData.cut_price}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        step="0.01"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">SKU</label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={formData.sku}
                                        onChange={handleInputChange}
                                        className={`form-control ${fieldErrors.sku ? 'is-invalid' : ''}`}
                                        placeholder="Enter product SKU"
                                    />
                                    {fieldErrors.sku && (
                                        <div className="invalid-feedback d-block">
                                            {fieldErrors.sku}
                                        </div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Short Details</label>
                                    <textarea
                                        name="short_details"
                                        value={formData.short_details}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        rows="3"
                                    ></textarea>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        rows="5"
                                    ></textarea>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Additional Information</label>
                                    <textarea
                                        name="additional_info"
                                        value={formData.additional_info}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        rows="5"
                                    ></textarea>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Stock</label>
                                    <input
                                        type="number"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        required
                                    />
                                </div>
                                <div className="mb-3 form-check">
                                    <input
                                        type="checkbox"
                                        name="ask_image"
                                        checked={formData.ask_image}
                                        onChange={handleInputChange}
                                        className="form-check-input"
                                    />
                                    <label className="form-check-label">Image Required?</label>
                                </div>
                                <div className="mb-3 form-check">
                                    <input
                                        type="checkbox"
                                        name="is_active"
                                        checked={formData.is_active}
                                        onChange={handleInputChange}
                                        className="form-check-input"
                                    />
                                    <label className="form-check-label">Is Active?</label>
                                </div>
                            </div>
                        </div>

                        {/* Product Variants Section */}
                        <div className="card mt-3">
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <h4 className="card-title mb-0">Product Variants</h4>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-success"
                                        onClick={addVariant}
                                    >
                                        + Add Variant
                                    </button>
                                </div>

                                {variants.length === 0 && (
                                    <p className="text-muted">No variants added. Click "Add Variant" to create variations like Size, Color, etc.</p>
                                )}

                                {variants.map((variant, variantIndex) => (
                                    <div key={variant.id} className="border rounded p-3 mb-3" style={{ backgroundColor: '#f8f9fa' }}>
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <div className="flex-grow-1 me-3">
                                                <label className="form-label fw-bold">Variant Name (e.g., Size, Color, Material)</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Enter variant name (e.g., Size)"
                                                    value={variant.name}
                                                    onChange={(e) => updateVariantName(variant.id, e.target.value)}
                                                />
                                                <div className="form-check mt-2">
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input"
                                                        id={`enableCombinations_${variant.id}`}
                                                        checked={variant.enableCombinations !== false}
                                                        onChange={(e) => setVariants(variants.map(v => 
                                                            v.id === variant.id ? { ...v, enableCombinations: e.target.checked } : v
                                                        ))}
                                                    />
                                                    <label className="form-check-label" htmlFor={`enableCombinations_${variant.id}`}>
                                                        Include in combinations
                                                    </label>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-danger mt-4"
                                                onClick={() => removeVariant(variant.id)}
                                                title="Remove this variant"
                                            >
                                                Remove Variant
                                            </button>
                                        </div>

                                        <div className="ms-3">
                                            <label className="form-label fw-bold mb-2">Options for {variant.name || 'this variant'}</label>
                                            {variant.options.map((option, optionIndex) => (
                                                <div key={option.id} className="row mb-3 align-items-start border-bottom pb-3">
                                                    <div className="col-md-4">
                                                        <label className="form-label small">Option Name</label>
                                                        <input
                                                            type="text"
                                                            className="form-control form-control-sm"
                                                            placeholder="Option name (e.g., Small)"
                                                            value={option.name}
                                                            onChange={(e) => updateVariantOption(variant.id, option.id, 'name', e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="col-md-3">
                                                        <label className="form-label small">Additional Price</label>
                                                        <div className="input-group input-group-sm">
                                                            <span className="input-group-text">+£</span>
                                                            <input
                                                                type="number"
                                                                className="form-control"
                                                                placeholder="0"
                                                                value={option.price}
                                                                onChange={(e) => updateVariantOption(variant.id, option.id, 'price', e.target.value)}
                                                                step="0.01"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="col-md-3">
                                                        <label className="form-label small">Stock</label>
                                                        <input
                                                            type="number"
                                                            className="form-control form-control-sm"
                                                            placeholder="Stock (optional)"
                                                            value={option.stock}
                                                            onChange={(e) => updateVariantOption(variant.id, option.id, 'stock', e.target.value)}
                                                        />
                                                    </div>
                                                    <div className="col-md-2">
                                                        <label className="form-label small">
                                                            Image (Optional)
                                                        </label>
                                                        <div className="d-flex flex-column gap-1">
                                                            {option.imagePreview ? (
                                                                <div className="position-relative">
                                                                    <img
                                                                        src={option.imagePreview}
                                                                        alt="Variant preview"
                                                                        className="img-thumbnail"
                                                                        style={{ width: '60px', height: '60px', objectFit: 'cover' }}
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-sm btn-danger position-absolute top-0 end-0"
                                                                        style={{ transform: 'translate(30%, -30%)' }}
                                                                        onClick={() => removeVariantImage(variant.id, option.id)}
                                                                        title="Remove image"
                                                                    >
                                                                        ×
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <input
                                                                    type="file"
                                                                    className="form-control form-control-sm"
                                                                    accept="image/*"
                                                                    onChange={(e) => handleVariantImageChange(variant.id, option.id, e)}
                                                                />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="col-12 mt-2">
                                                        <div className="d-flex gap-2 align-items-center flex-wrap">
                                                            {/* Polygon Drawing Button */}
                                                            {option.imagePreview && (
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <button
                                                                        type="button"
                                                                        className={`btn btn-sm ${
                                                                            option.polygon_shape 
                                                                                ? 'btn-success' 
                                                                                : isPolygonRequired(option) 
                                                                                    ? 'btn-warning' 
                                                                                    : 'btn-outline-primary'
                                                                        }`}
                                                                        onClick={() => openPolygonDrawer(variant.id, option.id)}
                                                                        title={option.polygon_shape ? 'Edit polygon shape' : 'Draw polygon shape'}
                                                                    >
                                                                        {option.polygon_shape ? '✓ Polygon Set' : 'Draw Polygon'}
                                                                    </button>
                                                                </div>
                                                            )}
                                                            
                                                            <button
                                                                type="button"
                                                                className="btn btn-sm btn-outline-danger"
                                                                onClick={() => removeVariantOption(variant.id, option.id)}
                                                                disabled={variant.options.length === 1}
                                                                title="Remove this option"
                                                            >
                                                                Remove Option
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-primary mt-2"
                                                onClick={() => addVariantOption(variant.id)}
                                            >
                                                + Add Option
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {variants && variants.length >= 2 && 
                                 variants.filter(v => v.enableCombinations !== false).length >= 2 && (
                                    <CombinationManager
                                        variants={variants}
                                        combinations={combinations}
                                        onChange={setCombinations}
                                    />
                                )}
                            </div>
                        </div>

                        <div className="card mt-3">
                            <div className="card-body">
                                <button
                                    type="submit"
                                    className="btn btn-primary w-md"
                                    disabled={loading}
                                >
                                    {loading ? 'Adding...' : 'Add Product'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-4">
                        <div className="card mb-3">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Main Product Image</h4>
                                {imagePreview && (
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="img-fluid mb-3"
                                        style={{ maxHeight: '200px' }}
                                    />
                                )}
                                <input
                                    type="file"
                                    name="image"
                                    onChange={handleFileChange}
                                    className="form-control"
                                    accept="image/*"
                                    required
                                />
                            </div>
                        </div>

                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Additional Images</h4>
                                <input
                                    type="file"
                                    name="additionalImages"
                                    onChange={handleAdditionalImagesChange}
                                    className="form-control"
                                    accept="image/*"
                                    multiple
                                />
                                {additionalPreviews.length > 0 && (
                                    <div className="mt-3 d-flex flex-wrap gap-2">
                                        {additionalPreviews.map((src, index) => (
                                            <img
                                                key={index}
                                                src={src}
                                                alt={`Additional ${index}`}
                                                className="img-thumbnail"
                                                style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </form>
            
            {/* Polygon Drawing Modal */}
            {showPolygonDrawer && currentPolygonOption && (
                <PolygonDrawer
                    imageUrl={currentPolygonOption.option.imagePreview}
                    existingPolygon={currentPolygonOption.option.polygon_shape}
                    onSave={savePolygonShape}
                    onClose={closePolygonDrawer}
                />
            )}
        </div>
    );
};

export default AddProduct;