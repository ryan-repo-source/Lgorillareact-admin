import api from '../helpers/api'
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddBanner = () => {
    const navigate = useNavigate();
    const [banner, setBanner] = useState({
        title: '',
        sub_title: '',
        button_name: '',
        button_link: '',
        description: '',
        image_path: null,
    });
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Update form values
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBanner((prev) => ({ ...prev, [name]: value }));
    };

    // Handle file input
    const handleFileChange = (e) => {
        const { name, files } = e.target;
        setBanner((prev) => ({ ...prev, [name]: files[0] }));
    };

    // Submit banner
    const handleSubmit = async (e) => {
        e.preventDefault();

        // Form validation
        if (!banner.title || !banner.image_path) {
            setErrorMessage('Title and Image are required.');
            return;
        }

        // Prepare form data
        const formData = new FormData();
        Object.keys(banner).forEach((key) => {
            formData.append(key, banner[key]);
        });

        try {
            const response = await api.post(
                `/banner/add-banner`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                }
            );

            if (response.status === 201) {
                setSuccessMessage(response.data.message);
                setErrorMessage('');
                setTimeout(function(){
                    navigate('/admin/banner');
                }, 2000)
            } else {
                setErrorMessage(response.data.message);
                setSuccessMessage('');
            }
        } catch (error) {
            console.error('Error adding banner:', error);
            setErrorMessage('An error occurred while adding the banner.');
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New Banner</h4>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Add New Banner</h4>

                                <div className="mb-3">
                                    <label htmlFor="title" className="form-label">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={banner.title}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="title"
                                        placeholder="Enter banner title"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="sub_title" className="form-label">
                                        Subtitle
                                    </label>
                                    <input
                                        type="text"
                                        name="sub_title"
                                        value={banner.sub_title}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="sub_title"
                                        placeholder="Enter banner subtitle"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="button_name" className="form-label">
                                        Button Text
                                    </label>
                                    <input
                                        type="text"
                                        name="button_name"
                                        value={banner.button_name}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="button_name"
                                        placeholder="Enter button text"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="button_link" className="form-label">
                                        Button Link
                                    </label>
                                    <input
                                        type="text"
                                        name="button_link"
                                        value={banner.button_link}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="button_link"
                                        placeholder="Enter button link"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="description" className="form-label">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={banner.description}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="description"
                                        placeholder="Enter banner description"
                                    ></textarea>
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="image_path" className="form-label">
                                        Image
                                    </label>
                                    <input
                                        type="file"
                                        name="image_path"
                                        onChange={handleFileChange}
                                        className="form-control"
                                        id="image_path"
                                    />
                                </div>

                                <div>
                                    <button type="submit" className="btn btn-primary w-md">
                                        Submit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default AddBanner;
