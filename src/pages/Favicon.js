import React, { useEffect, useState } from 'react';
import api from '../helpers/api'
import $ from 'jquery';
import { motion } from 'framer-motion';

const Favicon = () => {
    const [favicon, setFavicon] = useState('');
    const [image, setImage] = useState(null);

    // Handle file input change
    const handleFileChange = (e) => {
        setImage(e.target.files[0]);
    };

    // Fetch current favicon from the API
    const fetchFavicon = async () => {
        try {
            const response = await api.get(`/logo/favicon`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });
            setFavicon(response.data.data.img_path);
        } catch (error) {
            console.error('Error fetching favicon:', error);
        }
    };

    // Update favicon function
    const updateFavicon = async () => {
        if (!image) {
            showMessage('Please select an image to upload.', 'red');
            return;
        }

        const formData = new FormData();
        formData.append('image_name', 'favicon');
        formData.append('logo', image);

        try {
            const response = await api.post(
                `/logo/update`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.status === 200) {
                showMessage('Favicon updated successfully', 'green');
                fetchFavicon();
            } else {
                showMessage(response.data.message, 'red');
            }
        } catch (error) {
            console.error('Error updating favicon:', error);
            showMessage('Failed to update favicon', 'red');
        }
    };

    const showMessage = (message, color) => {
        const msgBox = $('.msg-box');
        msgBox.removeClass('red green').addClass(color).text(message);
    };

    useEffect(() => {
        fetchFavicon();
    }, []);

    // Auto-dismiss message after 3s
    useEffect(() => {
        if ($('.msg-box').text()) {
            const timer = setTimeout(() => {
                $('.msg-box').text('');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, []);

    return (
        <div className="container-fluid">
            {/* Page Title */}
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Favicon Management</h4>
                        <div className="page-title-right">
                            <ol className="breadcrumb m-0">
                                <li className="breadcrumb-item">
                                    <a href="#">Favicon</a>
                                </li>
                                <li className="breadcrumb-item active">Change Favicon</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            {/* Message Box */}
            <div className="row justify-content-center">
                <div className="col-md-7">
                    <motion.div
                        className="msg-box"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        Welcome to Favicon Management
                    </motion.div>
                </div>
            </div>

            {/* Favicon Update Section */}
            <div className="row justify-content-center">
                <motion.div
                    className="col-md-5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="logo-view mb-3">
                        {favicon && (
                            <motion.img
                                src={`${process.env.REACT_APP_SITE_URI}/${favicon}`}
                                alt="Favicon"
                                className="img-fluid"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.5 }}
                            />
                        )}
                    </div>
                    <div>
                        <label htmlFor="fileInput" className="form-label">
                            Change Favicon
                        </label>
                        <input
                            className="form-control form-control-lg"
                            id="fileInput"
                            type="file"
                            onChange={handleFileChange}
                            style={{ transition: 'transform 0.3s ease-in-out' }}
                            onFocus={(e) => e.target.style.transform = 'scale(1.02)'}
                            onBlur={(e) => e.target.style.transform = 'scale(1)'}
                        />
                    </div>
                    <motion.button
                        type="button"
                        onClick={updateFavicon}
                        className="btn mt-4 btn-primary btn-lg waves-effect waves-light"
                        whileHover={{ scale: 1.1 }}
                    >
                        Update Favicon
                    </motion.button>
                </motion.div>
            </div>
        </div>
    );
};

export default Favicon;
