import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../helpers/api';

const EditTestimonial = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: '',
        designation: '',
        rating: 5,
        review: '',
        is_active: false,
    });
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchTestimonialDetails = async () => {
        try {
            const response = await api.get(`/testimonial/get-testimonial/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data?.data;
            if (data) {
                setFormData({
                    name: data.name,
                    designation: data.designation,
                    rating: data.rating,
                    review: data.review,
                    is_active: data.is_active,
                });
            } else {
                setErrorMessage('Testimonial not found.');
            }
        } catch (error) {
            setErrorMessage('Failed to fetch testimonial details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTestimonialDetails();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleUpdateTestimonial = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const response = await api.put(`/testimonial/update-testimonial/${id}`, formData, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 200) {
                setSuccessMessage('Testimonial updated successfully!');
                setTimeout(() => navigate('/admin/testimonial'), 1200);
            } else {
                setErrorMessage(response.data?.message || 'Failed to update testimonial.');
            }
        } catch (error) {
            setErrorMessage('An error occurred while updating the testimonial.');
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
                        <h4 className="mb-sm-0 font-size-18">Edit Testimonial</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/testimonials" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleUpdateTestimonial}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Testimonial Details</h4>

                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="form-control" required />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Designation</label>
                                    <input type="text" name="designation" value={formData.designation} onChange={handleInputChange} className="form-control" />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Rating</label>
                                    <select name="rating" value={formData.rating} onChange={handleInputChange} className="form-select">
                                        <option value="1">1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                        <option value="5">5</option>
                                    </select>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Review</label>
                                    <textarea name="review" value={formData.review} onChange={handleInputChange} className="form-control" rows="5" required></textarea>
                                </div>
                                <div className="mb-3 form-check">
                                    <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="form-check-input" />
                                    <label className="form-check-label">Is Active?</label>
                                </div>

                                <button type="submit" className="btn btn-primary w-md" disabled={loading}>
                                    {loading ? 'Updating...' : 'Update Testimonial'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default EditTestimonial;