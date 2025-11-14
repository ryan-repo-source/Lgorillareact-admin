import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../helpers/api';
import PolygonDrawer from '../components/PolygonDrawer';
import CombinationManager from '../components/CombinationManager';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        category_id: '',
        selling_price: '',
        cut_price: '',
        slug: '',
        short_details: '',
        description: '',
        stock: '',
        sku: '',
        ask_image: 0,
        is_active: false,
        image: null,
    });

    const [imagePreview, setImagePreview] = useState(null);

    const [additionalImages, setAdditionalImages] = useState([]);     // new uploads
    const [additionalPreviews, setAdditionalPreviews] = useState([]);
    const [existingAdditional, setExistingAdditional] = useState([]); // [{id, image_path}]

    const [categories, setCategories] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(true);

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

    // Fetch product details
    const fetchProductDetails = async () => {
        try {
            const response = await api.get(`/product/get-product/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });

            const data = response.data?.data;
            if (!data) {
                setErrorMessage('Product not found.');
                return;
            }

            // Debug: Log the API response to check combinations
            console.log('📦 Product data from API:', data);
            if (data.variants && data.variants[0] && data.variants[0].options && data.variants[0].options[0]) {
                console.log('🔍 First option combinations:', data.variants[0].options[0].combinations);
            }

            // 1) Main product info
            setFormData({
                name: data.name,
                category_id: data.category_id || '',
                selling_price: data.selling_price,
                cut_price: data.cut_price || '',
                slug: data.slug,
                short_details: data.short_details,
                description: data.description,
                stock: data.stock,
                sku: data.sku,
                is_active: !!data.is_active,
                ask_image: !!data.ask_image,
                image: null, // keep null until user selects a new main image
            });

            // 2) Main image preview from products.image_path
            if (data.image_path) {
                setImagePreview(`${process.env.REACT_APP_UPLOAD_URI}/${data.image_path}`);
            } else {
                setImagePreview(null);
            }

            // 3) Additional images (from product_images): [{ id, image_path }]
            if (Array.isArray(data.additionalImages)) {
                setExistingAdditional(
                    data.additionalImages.map(img => ({
                        id: img.id,
                        url: `${process.env.REACT_APP_UPLOAD_URI}/${img.image_path}`,
                    }))
                );
            } else {
                setExistingAdditional([]);
            }

            // 4) Load variants data if exists (UPDATED with image support)
            if (Array.isArray(data.variants) && data.variants.length > 0) {
                // Check which variants are used in combinations
                const variantsUsedInCombinations = new Set();
                data.variants.forEach(variant => {
                    if (variant.options) {
                        variant.options.forEach(option => {
                            if (option.combinations && Object.keys(option.combinations).length > 0) {
                                // Parse combination keys to find which variants are involved
                                Object.keys(option.combinations).forEach(combinationKey => {
                                    // Find all variants that match options in this combination key
                                    data.variants.forEach(v => {
                                        if (v.options) {
                                            v.options.forEach(o => {
                                                const optionSlug = o.name.toLowerCase().replace(/\s+/g, '-');
                                                if (combinationKey.includes(optionSlug)) {
                                                    variantsUsedInCombinations.add(v.id);
                                                }
                                            });
                                        }
                                    });
                                });
                            }
                        });
                    }
                });

                setVariants(
                    data.variants.map((variant, variantIndex) => ({
                        id: variant.id || Date.now() + Math.random(),
                        name: variant.name,
                        enableCombinations: variantsUsedInCombinations.has(variant.id) || variant.enableCombinations !== false,
                        tempId: variantIndex,
                        options: Array.isArray(variant.options) ? variant.options.map((opt, optionIndex) => ({
                            id: opt.id || Date.now() + Math.random(),
                            name: opt.name,
                            price: opt.additional_price || '0',
                            stock: opt.stock || '',
                            image_path: opt.image_path || null,
                            imagePreview: opt.image_path ? `${process.env.REACT_APP_UPLOAD_URI}/${opt.image_path}` : null,
                            image: null, // for new uploads
                            polygon_shape: opt.polygon_shape || null,
                            tempId: optionIndex
                        })) : []
                    }))
                );

                // 5) Load combinations if they exist
                // Combinations are stored in the first option of the first variant
                if (data.variants[0] && data.variants[0].options && data.variants[0].options[0]) {
                    const firstOption = data.variants[0].options[0];
                    if (firstOption.combinations && typeof firstOption.combinations === 'object') {
                        const combinationsArray = Object.entries(firstOption.combinations).map(([key, value]) => ({
                            combination_key: key,
                            image_path: value.image_path, // Keep original path for editing
                            imagePreview: value.image_path ? `${process.env.REACT_APP_UPLOAD_URI}/${value.image_path}` : null,
                            image: null, // Will be File object for new uploads
                            polygon_shape: value.polygon_shape || null,
                            additional_price: value.additional_price || 0,
                            stock: value.stock || 0
                        }));
                        setCombinations(combinationsArray);
                        console.log('✅ Loaded combinations:', combinationsArray);
                    } else {
                        setCombinations([]);
                    }
                } else {
                    setCombinations([]);
                }
            } else {
                setVariants([]);
                setCombinations([]);
            }
        } catch (error) {
            setErrorMessage('Failed to fetch product details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Fetch categories
    const fetchCategories = async () => {
        try {
            const response = await api.get('/category/get-categories', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setCategories(response.data?.data || []);
        } catch (error) {
            console.error('Failed to fetch categories:', error);
        }
    };

    useEffect(() => {
        fetchProductDetails();
        fetchCategories();
    }, [id]);

    const handleAdditionalImagesChange = (e) => {
        const files = Array.from(e.target.files || []);
        setAdditionalImages(files);
        setAdditionalPreviews(files.map((f) => URL.createObjectURL(f)));
    };

    const handleDeleteAdditional = async (imageId, index) => {
        try {
            const resp = await api.delete(`/product/product-image/${imageId}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            if (resp.status === 200) {
                // remove from UI immediately
                setExistingAdditional((prev) => prev.filter((img) => img.id !== imageId));
                setSuccessMessage('Image deleted.');
                setTimeout(() => setSuccessMessage(''), 1200);
            } else {
                setErrorMessage('Failed to delete image.');
            }
        } catch (err) {
            setErrorMessage('Error deleting image.');
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;

        // Clear field-specific error when user types
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: '' }));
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

    // Variant Management Functions
    const addVariant = () => {
        setVariants([...variants, {
            id: Date.now(),
            name: '',
            enableCombinations: false,
            tempId: variants.length,
            options: [{
                id: Date.now(),
                name: '',
                price: '0',
                stock: '',
                image: null,
                imagePreview: null,
                image_path: null,
                polygon_shape: null,
                tempId: 0
            }]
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
                ? {
                    ...v,
                    options: [...v.options, {
                        id: Date.now(),
                        name: '',
                        price: '0',
                        stock: '',
                        image: null,
                        imagePreview: null,
                        image_path: null,
                        polygon_shape: null,
                        tempId: v.options.length
                    }]
                }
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
                                ? {
                                    ...o,
                                    image: file,
                                    imagePreview: URL.createObjectURL(file),
                                    image_path: null // Clear existing image path when uploading new image
                                }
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
                            ? {
                                ...o,
                                image: null,
                                imagePreview: null,
                                image_path: null,
                                polygon_shape: null
                            }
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

        if (!option || (!option.imagePreview && !option.image_path)) {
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
        return formData.ask_image && (option.imagePreview || option.image_path);
    };

    const handleUpdateProduct = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');
        setFieldErrors({ sku: '', slug: '' }); // Clear previous field errors
        // Polygon validation removed - now optional

        const data = new FormData();
        for (const key in formData) {
            if (formData[key] !== null) {
                if (key === 'is_active' || key === 'ask_image') {
                    data.append(key, formData[key] ? 1 : 0);
                } else {
                    data.append(key, formData[key]);
                }
            }
        }

        // Append additional images
        additionalImages.forEach(file => {
            data.append('additionalImages', file);
        });

        // Process and append variants data with image support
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
        } else {
            data.append('variants', JSON.stringify([]));
        }

        // Process and append combinations
        if (combinations.length > 0) {
            const processedCombinations = combinations.map((combo, index) => ({
                combination_key: combo.combination_key,
                image_path: combo.image_path || null, // Keep existing image path if no new image
                polygon_shape: combo.polygon_shape || null,
                additional_price: combo.additional_price || 0,
                stock: combo.stock || 0,
                tempId: index
            }));

            console.log('💡 Sending combinations:', processedCombinations);
            data.append('combinations', JSON.stringify(processedCombinations));

            // Append combination images (only if new image was uploaded)
            combinations.forEach((combo, index) => {
                if (combo.image) {
                    const fieldName = `combination_${index}`;
                    console.log(`💡 Adding new combination image: ${fieldName}`, combo.image.name);
                    data.append(fieldName, combo.image);
                } else if (combo.image_path) {
                    console.log(`💡 Keeping existing combination image: ${combo.image_path}`);
                }
            });
        } else {
            console.log('💡 No combinations to send');
            data.append('combinations', JSON.stringify([]));
        }

        try {
            const response = await api.put(`/product/update-product/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 200) {
                setSuccessMessage('Product updated successfully!');
                setTimeout(() => navigate('/admin/products'), 1200);
            } else {
                setErrorMessage(response.data?.message || 'Failed to update product.');
            }
        } catch (error) {
            console.error('Error updating product:', error);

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
                    'An error occurred while updating the product. Please try again.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="Loading">Loading...</div>;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Edit Product</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/products" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleUpdateProduct}>
                <div className="row">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Product Details</h4>

                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="form-control" required />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Category</label>
                                    <select
                                        name="category_id"
                                        value={formData.category_id}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        required>
                                        <option value="">-- Select Category --</option>
                                        {categories.map((cat) => (
                                            <option key={cat.id} value={cat.id}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">Selling Price</label>
                                    <input type="number" name="selling_price" value={formData.selling_price} onChange={handleInputChange} className="form-control" step="0.01" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Cut Price</label>
                                    <input type="number" name="cut_price" value={formData.cut_price} onChange={handleInputChange} className="form-control" step="0.01" />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Slug</label>
                                    <input
                                        type="text"
                                        name="slug"
                                        value={formData.slug}
                                        onChange={handleInputChange}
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
                                    <label className="form-label">Short Details</label>
                                    <textarea name="short_details" value={formData.short_details} onChange={handleInputChange} className="form-control" rows="3"></textarea>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Description</label>
                                    <textarea name="description" value={formData.description} onChange={handleInputChange} className="form-control" rows="5"></textarea>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Stock</label>
                                    <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} className="form-control" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">SKU</label>
                                    <input
                                        type="text"
                                        name="sku"
                                        value={formData.sku}
                                        onChange={handleInputChange}
                                        className={`form-control ${fieldErrors.sku ? 'is-invalid' : ''}`}
                                        required
                                    />
                                    {fieldErrors.sku && (
                                        <div className="invalid-feedback d-block">
                                            {fieldErrors.sku}
                                        </div>
                                    )}
                                </div>
                                <div className="mb-3 form-check">
                                    <input type="checkbox" name="ask_image" checked={formData.ask_image} onChange={handleInputChange} className="form-check-input" />
                                    <label className="form-check-label">Image Required?</label>
                                </div>
                                <div className="mb-3 form-check">
                                    <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="form-check-input" />
                                    <label className="form-check-label">Is Active?</label>
                                </div>
                            </div>
                        </div>

                        {/* Product Variants Section - UPDATED with image support */}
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
                                                            {/* Show existing image OR new upload preview OR upload button */}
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
                                                            ) : option.image_path ? (
                                                                <div className="position-relative">
                                                                    <img
                                                                        src={`${process.env.REACT_APP_UPLOAD_URI}/${option.image_path}`}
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
                                                            {(option.imagePreview || option.image_path) && (
                                                                <div className="d-flex align-items-center gap-2">
                                                                    <button
                                                                        type="button"
                                                                        className={`btn btn-sm ${option.polygon_shape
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
                                <button type="submit" className="btn btn-primary w-md" disabled={loading}>
                                    {loading ? 'Updating...' : 'Update Product'}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-4">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Product Image</h4>
                                {imagePreview && (
                                    <img src={imagePreview} alt="Preview" className="img-fluid mb-3" style={{ maxHeight: '200px' }} />
                                )}
                                <input type="file" name="image" onChange={handleFileChange} className="form-control" accept="image/*" />
                            </div>
                        </div>
                        {/* Existing additional images */}
                        <div className="card mt-3">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Existing Additional Images</h4>
                                {existingAdditional.length > 0 ? (
                                    <div className="d-flex flex-wrap gap-2">
                                        {existingAdditional.map((img, idx) => (
                                            <div key={img.id} className="position-relative">
                                                <img
                                                    src={img.url}
                                                    alt={`Additional ${idx}`}
                                                    className="img-thumbnail"
                                                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                                />
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-danger"
                                                    style={{ position: 'absolute', top: 4, right: 4 }}
                                                    onClick={() => handleDeleteAdditional(img.id, idx)}
                                                    title="Delete"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-muted mb-0">No additional images.</p>
                                )}
                            </div>
                        </div>

                        {/* Upload new additional images */}
                        <div className="card mt-3">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Upload New Additional Images</h4>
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
                                                alt={`Preview ${index}`}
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
                    imageUrl={
                        currentPolygonOption.option.imagePreview ||
                        (currentPolygonOption.option.image_path
                            ? `${process.env.REACT_APP_UPLOAD_URI}/${currentPolygonOption.option.image_path}`
                            : null)
                    }
                    existingPolygon={currentPolygonOption.option.polygon_shape}
                    onSave={savePolygonShape}
                    onClose={closePolygonDrawer}
                />
            )}
        </div>
    );
};

export default EditProduct;