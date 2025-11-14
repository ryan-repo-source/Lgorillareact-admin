import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../helpers/api';

const EditGallery = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        is_active: false,
        image: null,
    });
    const [imagePreview, setImagePreview] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchImageDetails = async () => {
        try {
            const response = await api.get(`/gallery/get-image/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data?.data;
            if (data) {
                setFormData({
                    name: data.name,
                    is_active: data.is_active,
                    image: null,
                });
                if (data.image_path) {
                    setImagePreview(`${process.env.REACT_APP_UPLOAD_URI}/${data.image_path}`);
                }
            } else {
                setErrorMessage('Image not found.');
            }
        } catch (error) {
            setErrorMessage('Failed to fetch image details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchImageDetails();
    }, [id]);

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

    const handleUpdateImage = async (e) => {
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
            const response = await api.put(`/gallery/update-image/${id}`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 200) {
                setSuccessMessage('Image updated successfully!');
                setTimeout(() => navigate('/admin/gallery'), 1200);
            } else {
                setErrorMessage(response.data?.message || 'Failed to update image.');
            }
        } catch (error) {
            setErrorMessage('An error occurred while updating the image.');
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
                        <h4 className="mb-sm-0 font-size-18">Edit Gallery Image</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/gallery" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleUpdateImage}>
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
                                    {loading ? 'Updating...' : 'Update Image'}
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
                                <input type="file" name="image" onChange={handleFileChange} className="form-control" accept="image/*" />
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default EditGallery;