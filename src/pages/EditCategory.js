import React, { useEffect, useState } from 'react';
import api from '../helpers/api';
import { useParams, useNavigate, Link } from 'react-router-dom';

const EditCategory = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [category, setCategory] = useState({ name: '' });
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const fetchCategoryDetails = async () => {
        try {
            const response = await api.get(`/category/get-category/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data?.data;
            if (data) {
                setCategory({ name: data.name });
            } else {
                setErrorMessage('Category not found.');
            }
        } catch (error) {
            setErrorMessage('Failed to fetch category details. Please try again.');
        }
    };

    useEffect(() => {
        fetchCategoryDetails();
    }, [id]);

    const handleInputChange = (e) => {
        const { value } = e.target;
        setCategory({ name: value });
    };

    const handleUpdateCategory = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        if (!category.name.trim()) {
            setErrorMessage('Category name is required.');
            return;
        }

        try {
            const response = await api.put(
                `/category/update-category/${id}`,
                { name: category.name },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                }
            );

            if (response.status === 200) {
                setSuccessMessage('Category updated successfully!');
                setTimeout(() => navigate('/admin/categories/normal'), 1200);
            } else {
                setErrorMessage(response.data?.message || 'Failed to update category.');
            }
        } catch (error) {
            setErrorMessage('An error occurred while updating the category.');
        }
    };

    if (!category.name) {
        return <div className="Loading">Loading...</div>;
    }
    
    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Edit Category</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/categories" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleUpdateCategory}>
                <div className="row justify-content-center">
                    <div className="col-lg-6">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Edit Category Name</h4>
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={category.name || ''}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        placeholder="Enter category name"
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary w-md">
                                    Update Category
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default EditCategory;