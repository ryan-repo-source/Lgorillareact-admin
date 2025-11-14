import React, { useEffect, useState } from 'react';
import api from '../helpers/api'
import { useParams, useNavigate } from 'react-router-dom';

const ServiceEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [service, setService] = useState(null);
    const [imgPreview, setImgPreview] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Handle input field changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setService((prev) => ({ ...prev, [name]: value }));
    };

    // Handle file input changes
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setService((prev) => ({ ...prev, image_path: file }));
            setImgPreview(URL.createObjectURL(file));
        }
    };

    // Fetch the existing service data
    const fetchServiceDetails = async () => {
        try {
            const response = await api.get(
                `/service/get-service/${id}`,
                { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
            );
            setService(response.data.data);
            setImgPreview(`${process.env.REACT_APP_SITE_URI}uploads/services/${response.data.data.image_path}`);
        } catch (error) {
            setErrorMessage("Failed to fetch service details. Please try again.");
        }
    };

    // Update the service
    const handleUpdateService = async (e) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const formData = new FormData();
            Object.keys(service).forEach((key) => {
                formData.append(key, service[key]);
            });

            const response = await api.put(
                `/service/update-service/${id}`,
                formData,
                { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
            );

            if (response.status === 200) {
                setSuccessMessage("Service updated successfully!");
                setTimeout(() => {
                    navigate('/admin/service');
                }, 2000);
            } else {
                setErrorMessage(response.data.message || "Failed to update service.");
            }
        } catch (error) {
            setErrorMessage("An error occurred while updating the service. Please try again.");
        }
    };

    // Fetch service details on component mount
    useEffect(() => {
        fetchServiceDetails();
    }, [id]);

    if (!service) {
        return <div className="Loading">Loading...</div>;
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Edit Service</h4>
                    </div>
                </div>
            </div>

            <form onSubmit={handleUpdateService}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Service Content</h4>

                                {/* Display Error and Success Messages */}
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                {/* Title */}
                                <div className="mb-3">
                                    <label htmlFor="title" className="form-label">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={service.title || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="title"
                                        placeholder="Enter service title"
                                    />
                                </div>

                                {/* Detail */}
                                <div className="mb-3">
                                    <label htmlFor="detail" className="form-label">
                                        Detail
                                    </label>
                                    <textarea
                                        name="detail"
                                        value={service.detail || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="detail"
                                        rows="4"
                                        placeholder="Enter service detail"
                                    ></textarea>
                                </div>

                                <button type="submit" className="btn btn-primary w-md">
                                    Update Service
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-4">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Service Image</h4>
                                {imgPreview && (
                                    <img
                                        src={imgPreview}
                                        alt="Preview"
                                        className="img-fluid mb-3"
                                        style={{ maxHeight: "300px" }}
                                    />
                                )}
                                <input
                                    type="file"
                                    name="image_path"
                                    onChange={handleFileChange}
                                    className="form-control"
                                    accept="image/*"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default ServiceEdit;
