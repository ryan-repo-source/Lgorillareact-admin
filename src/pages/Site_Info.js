import React, { useEffect, useState } from 'react';
import api from '../helpers/api'
import { motion, AnimatePresence } from 'framer-motion';
import { FiLoader, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const Site_Info = () => {
    const [content, setContent] = useState([]);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchContent = async () => {
        setIsLoading(true);
        try {
            const response = await api.get(`/api/site-info`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setContent(response.data);
        } catch (error) {
            console.error('Error fetching site info:', error);
            setMessage({ text: 'Failed to fetch site info.', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e, type) => {
        setContent((prev) =>
            prev.map((item) => (item.type === type ? { ...item, value: e.target.value } : item))
        );
    };

    const handleUpdateContent = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setMessage({ text: '', type: '' });
        try {
            for (const item of content) {
                await api.post(`/api/site-info`, item, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
            }
            setMessage({ text: 'Content updated successfully.', type: 'success' });
            setLastUpdated(new Date().toLocaleTimeString());
            fetchContent();
        } catch (error) {
            console.error('Error updating site info:', error);
            setMessage({ text: 'Failed to update content.', type: 'error' });
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        fetchContent();
    }, []);

    // Auto-dismiss message after 3s
    useEffect(() => {
        if (message.text) {
            const timer = setTimeout(() => setMessage({ text: '', type: '' }), 3000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const renderSkeleton = () =>
        Array.from({ length: 3 }).map((_, i) => (
            <div className="row mb-4" key={i}>
                <div className="col-sm-3 placeholder-glow">
                    <div className="placeholder col-12 rounded" style={{ height: '2rem' }} />
                </div>
                <div className="col-sm-9 placeholder-glow">
                    <div className="placeholder col-12 rounded" style={{ height: '2rem' }} />
                </div>
            </div>
        ));

    return (
        <motion.div
            className="container-fluid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
        >
            <div className="row mb-3">
                <div className="col-12">
                    <div className="page-title-box d-flex align-items-center justify-content-between">
                        <h4 className="mb-0 font-size-18">Site Info</h4>
                        {lastUpdated && (
                            <small className="text-muted">Updated at {lastUpdated}</small>
                        )}
                    </div>
                </div>
            </div>

            <form onSubmit={handleUpdateContent}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <motion.div
                            className="card shadow-lg"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                        >
                            <div className="card-body">
                                <h4 className="card-title mb-4">Edit Site Info</h4>

                                <AnimatePresence>
                                    {message.text && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className={`alert ${
                                                message.type === 'success'
                                                    ? 'alert-success'
                                                    : 'alert-danger'
                                            } d-flex align-items-center`}
                                            role="alert"
                                        >
                                            <motion.div
                                                initial={{ scale: 0 }}
                                                animate={{ scale: 1.2 }}
                                                transition={{ type: 'spring', stiffness: 300 }}
                                            >
                                                {message.type === 'success' ? (
                                                    <FiCheckCircle className="me-2" />
                                                ) : (
                                                    <FiXCircle className="me-2" />
                                                )}
                                            </motion.div>
                                            {message.text}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {isLoading ? (
                                    renderSkeleton()
                                ) : (
                                    content.map((item) => (
                                        <motion.div
                                            className="row mb-4"
                                            key={item.type}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.1 }}
                                        >
                                            <label
                                                htmlFor={item.type}
                                                className="col-sm-3 col-form-label text-capitalize"
                                            >
                                                {item.type.replace(/_/g, ' ')}
                                            </label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    id={item.type}
                                                    name={item.type}
                                                    className="form-control input-glow"
                                                    value={item.value}
                                                    onChange={(e) => handleInputChange(e, item.type)}
                                                    placeholder={`Enter ${item.type}`}
                                                    autoComplete="off"
                                                />
                                            </div>
                                        </motion.div>
                                    ))
                                )}

                                <div className="d-flex justify-content-end">
                                    <button
                                        type="submit"
                                        className="btn btn-primary w-md d-flex align-items-center justify-content-center"
                                        disabled={isSubmitting}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <FiLoader className="me-2 spinner-border spinner-border-sm" />
                                                Updating...
                                            </>
                                        ) : (
                                            'Submit'
                                        )}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </form>
        </motion.div>
    );
};

export default Site_Info;
