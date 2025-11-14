import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api'
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';

const Service = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchServices = async () => {
        try {
            const response = await api.get(`/service/get-services`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setServices(response.data.data || []);
        } catch (error) {
            console.error('Error fetching services:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteService = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this service?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/service/delete-service/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setServices((prev) => prev.filter((service) => service._id !== id));
        } catch (error) {
            console.error('Error deleting service:', error.message);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const renderSkeleton = () =>
        Array.from({ length: 4 }).map((_, i) => (
            <tr key={i}>
                <td className="placeholder-glow">
                    <span className="placeholder col-6" />
                </td>
                <td className="placeholder-glow">
                    <span className="placeholder col-4" style={{ height: '40px', display: 'block' }} />
                </td>
                <td className="placeholder-glow">
                    <span className="placeholder col-7" />
                </td>
                <td className="placeholder-glow">
                    <span className="placeholder col-3" />
                </td>
            </tr>
        ));

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 font-size-18">Service Management</h4>
                    <Link to="/admin/add-service" className="btn btn-primary shadow-sm">
                        Add New
                    </Link>
                </div>
            </div>

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Image</th>
                                    <th>Title</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    renderSkeleton()
                                ) : (
                                    <AnimatePresence>
                                        {services.map((service, index) => (
                                            <motion.tr
                                                key={service._id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <td>{index + 1}</td>
                                                <td>
                                                    <img
                                                        src={`${process.env.REACT_APP_SITE_URI}/uploads/services/${service.image_path}`}
                                                        alt="Service"
                                                        className="img-thumbnail"
                                                        style={{ maxWidth: '80px', borderRadius: '8px' }}
                                                    />
                                                </td>
                                                <td className="h6">{service.title}</td>
                                                <td>
                                                    <Link
                                                        to={`/admin/service/${service._id}/edit`}
                                                        className="btn btn-outline-info btn-sm me-2"
                                                        title="Edit"
                                                    >
                                                        <FiEdit2 />
                                                    </Link>
                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() => deleteService(service._id)}
                                                        title="Delete"
                                                    >
                                                        <FiTrash2 />
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </tbody>
                        </table>
                        {!loading && services.length === 0 && (
                            <div className="text-center mt-4 text-muted">No services found.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Service;
