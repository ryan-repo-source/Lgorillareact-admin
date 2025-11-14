import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api';

const AddTestimonial = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        designation: '',
        rating: 5,
        review: '',
        is_active: true,
    });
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            const response = await api.post('/testimonial/add-testimonial', formData, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 201) {
                setSuccessMessage(response.data?.message || 'Testimonial added successfully.');
                setTimeout(() => navigate('/admin/testimonial'), 1000);
            } else {
                setErrorMessage(response.data?.message || 'Something went wrong.');
            }
        } catch (error) {
            console.error('Error adding testimonial:', error);
            setErrorMessage('An error occurred while adding the testimonial.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New Testimonial</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/testimonials" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleSubmit}>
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
                                    {loading ? 'Adding...' : 'Add Testimonial'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddTestimonial;