import React, { useEffect, useState, useRef } from 'react';
import api from '../helpers/api';
import $ from 'jquery';
import { motion } from 'framer-motion';

const Logo = () => {
    const [logos, setLogos] = useState({
        headerLogo: '',
        footerLogo: ''
    });

    const [images, setImages] = useState({
        headerLogo: null,
        footerLogo: null
    });

    const [loading, setLoading] = useState({
        headerLogo: false,
        footerLogo: false
    });

    const handleFileChange = (e, type) => {
        setImages({ ...images, [type]: e.target.files[0] });
    };

    const fetchLogos = async () => {
        try {
            const headerRes = await api.get(`/logo/header_logo`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });

            const footerRes = await api.get(`/logo/footer_logo`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });

            setLogos({
                headerLogo: headerRes.data.data.img_path,
                footerLogo: footerRes.data.data.img_path
            });
        } catch (error) {
            console.error('Error fetching logos:', error);
        }
    };

    const updateLogo = async (type, inputRef, onReset) => {
        if (!images[type]) {
            showMessage('Please select an image first.', 'red');
            return;
        }

        setLoading(prev => ({ ...prev, [type]: true }));

        const formData = new FormData();
        const fileField = type === 'headerLogo' ? 'header_logo' : 'footer_logo';

        formData.append('image_name', fileField);
        formData.append('logo', images[type]);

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
                showMessage('Logo updated successfully', 'green');
                fetchLogos();
            } else {
                showMessage(response.data.message, 'red');
            }
        } catch (error) {
            console.error('Error updating logo:', error);
            showMessage('Failed to update logo', 'red');
        } finally {
            setLoading(prev => ({ ...prev, [type]: false }));

            if (inputRef?.current) {
                inputRef.current.value = '';
            }

            onReset?.(); // clear preview
        }
    };

    const showMessage = (message, color) => {
        const msgBox = $('.msg-box');
        msgBox.removeClass('red green').addClass(color).text(message);
    };

    useEffect(() => {
        fetchLogos();
    }, []);

    return (
        <motion.div
            className="container-fluid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            {/* Page Title */}
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Logo Management</h4>
                        <div className="page-title-right">
                            <ol className="breadcrumb m-0">
                                <li className="breadcrumb-item">
                                    <a href="#">Logo</a>
                                </li>
                                <li className="breadcrumb-item active">Change Logo</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </div>

            {/* Message Box */}
            <div className="row justify-content-center">
                <div className="col-md-7">
                    <div className="msg-box">Welcome to Logo Management</div>
                </div>
            </div>

            {/* Logo Update Sections */}
            <div className="row justify-content-evenly">
                <LogoSection
                    title="Header Logo"
                    logoPath={logos.headerLogo}
                    imagePreview={images.headerLogo}
                    loading={loading.headerLogo}
                    onFileChange={(e) => handleFileChange(e, 'headerLogo')}
                    onUpdate={(ref, reset) => updateLogo('headerLogo', ref, reset)}
                    onReset={() => setImages(prev => ({ ...prev, headerLogo: null }))}
                />

                <LogoSection
                    title="Footer Logo"
                    logoPath={logos.footerLogo}
                    imagePreview={images.footerLogo}
                    loading={loading.footerLogo}
                    onFileChange={(e) => handleFileChange(e, 'footerLogo')}
                    onUpdate={(ref, reset) => updateLogo('footerLogo', ref, reset)}
                    onReset={() => setImages(prev => ({ ...prev, footerLogo: null }))}
                />
            </div>
        </motion.div>
    );
};

const LogoSection = ({ title, logoPath, imagePreview, loading, onFileChange, onUpdate, onReset }) => {
    const fileInputRef = useRef();

    return (
        <div className="col-md-5">
            <div className="logo-view mb-3">
                <motion.img
                    src={
                        imagePreview
                            ? URL.createObjectURL(imagePreview)
                            : `${process.env.REACT_APP_UPLOAD_URI}/${logoPath || '/assets/images/loading.gif'}`
                    }
                    alt={title}
                    className="img-fluid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                    onError={(e) => (e.target.src = `/assets/images/loading.gif`)}
                />
            </div>

            <div>
                <label htmlFor={`fileInput-${title}`} className="form-label">
                    {title}
                </label>
                <input
                    ref={fileInputRef}
                    className="form-control form-control-lg"
                    id={`fileInput-${title}`}
                    type="file"
                    onChange={onFileChange}
                    disabled={loading}
                />
            </div>

            <motion.button
                type="button"
                onClick={() => onUpdate(fileInputRef, onReset)}
                className="btn mt-4 btn-primary btn-lg waves-effect waves-light"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                disabled={loading}
            >
                {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" />
                ) : (
                    `Update ${title}`
                )}
            </motion.button>
        </div>
    );
};

export default Logo;
