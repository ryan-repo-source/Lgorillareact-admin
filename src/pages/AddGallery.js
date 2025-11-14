import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const AddGallery = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        is_active: true,
        image: null,
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        const data = new FormData();
        for (const key in formData) {
            if (formData[key] !== null) {
                data.append(key, formData[key]);
            }
        }
        
        try {
            const response = await api.post('/gallery/add-image', data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });
            
            if (response.status === 201) {
                setSuccessMessage(response.data?.message || 'Image added successfully.');
                setTimeout(() => navigate('/admin/gallery'), 1000);
            } else {
                setErrorMessage(response.data?.message || 'Something went wrong.');
            }
        } catch (error) {
            console.error('Error adding image:', error);
            setErrorMessage('An error occurred while adding the image.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New Gallery Image</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/gallery" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleSubmit}>
                <div className="row">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Image Details</h4>

                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="form-control" required />
                                </div>
                                <div className="mb-3 form-check">
                                    <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="form-check-input" />
                                    <label className="form-check-label">Is Active?</label>
                                </div>

                                <button type="submit" className="btn btn-primary w-md" disabled={loading}>
                                    {loading ? 'Adding...' : 'Add Image'}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-4">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Gallery Image</h4>
                                {imagePreview && (
                                    <img src={imagePreview} alt="Preview" className="img-fluid mb-3" style={{ maxHeight: '200px' }} />
                                )}
                                <input type="file" name="image" onChange={handleFileChange} className="form-control" accept="image/*" required />
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddGallery;