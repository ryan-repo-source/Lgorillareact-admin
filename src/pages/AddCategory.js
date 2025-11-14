import api from '../helpers/api';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AddCategory = () => {
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        if (!name.trim()) {
            setErrorMessage('Category name is required.');
            return;
        }

        try {
            // Update the endpoint to match your new Node.js route
            const response = await api.post('/category/add-category', { name }, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 201) {
                setSuccessMessage(response.data?.message || 'Category added successfully.');
                setTimeout(() => navigate('/admin/categories/normal'), 1000);
            } else {
                setErrorMessage(response.data?.message || 'Something went wrong.');
            }
        } catch (error) {
            console.error('Error adding category:', error);
            setErrorMessage('An error occurred while adding the category.');
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New Category</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/categories" className="back-btn">
                ← Back
            </Link>

            <form onSubmit={handleSubmit}>
                <div className="row justify-content-center">
                    <div className="col-lg-6">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Add Category Name</h4>

                                <div className="mb-3">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="form-control"
                                        placeholder="Enter category name"
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary w-md">Submit</button>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddCategory;