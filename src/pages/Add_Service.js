import api from '../helpers/api'
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AddService = () => {
    const navigate = useNavigate();
    const [service, setService] = useState({
        title: '',
        detail: '',
        image_path: null,
    });
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setService((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const { name, files } = e.target;
        setService((prev) => ({ ...prev, [name]: files[0] }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!service.title || !service.detail || !service.image_path) {
            setErrorMessage('Title, detail, and image are required.');
            return;
        }

        const formData = new FormData();
        Object.keys(service).forEach((key) => {
            formData.append(key, service[key]);
        });

        try {
            const response = await api.post(
                `/service/add-service`,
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
                setTimeout(() => {
                    navigate('/admin/service');
                }, 2000);
            } else {
                setErrorMessage(response.data.message);
                setSuccessMessage('');
            }
        } catch (error) {
            console.error('Error adding service:', error);
            setErrorMessage('An error occurred while adding the service.');
        }
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New Service</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/services" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <form onSubmit={handleSubmit}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                <h4 className="card-title mb-4">Add New Service</h4>

                                <div className="mb-3">
                                    <label htmlFor="title" className="form-label">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={service.title}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="title"
                                        placeholder="Enter service title"
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="detail" className="form-label">
                                        Detail
                                    </label>
                                    <textarea
                                        name="detail"
                                        value={service.detail}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="detail"
                                        placeholder="Enter service detail"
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
                                        accept="image/*"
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

export default AddService;
