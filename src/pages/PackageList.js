import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const PackageList = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchPackages = async () => {
        try {
            const res = await api.get('/packages', {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`
                }
            });
            setPackages(res.data.data || []);
        } catch (err) {
            console.error('Error fetching packages:', err);
        } finally {
            setLoading(false);
        }
    };

    const deletePackage = async (id) => {
        if (!window.confirm('Are you sure you want to delete this package?')) return;
        try {
            await api.delete(`/packages/${id}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`
                }
            });
            setPackages((prev) => prev.filter(pkg => pkg._id !== id));
        } catch (err) {
            console.error('Error deleting package:', err);
        }
    };

    useEffect(() => {
        fetchPackages();
    }, []);

    const renderSkeleton = () =>
        Array.from({ length: 4 }).map((_, i) => (
            <tr key={i}>
                <td className="placeholder-glow"><span className="placeholder col-6" /></td>
                <td className="placeholder-glow"><span className="placeholder col-5" /></td>
                <td className="placeholder-glow"><span className="placeholder col-4" /></td>
                <td className="placeholder-glow"><span className="placeholder col-2" /></td>
                <td className="placeholder-glow"><span className="placeholder col-2" /></td>
                <td className="placeholder-glow"><span className="placeholder col-2" /></td>
            </tr>
        ));

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 font-size-18">Package Management</h4>
                    <Link to="/admin/add-package" className="btn btn-primary shadow-sm">
                        Add New Package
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
                                    <th>Package Name</th>
                                    <th>Price</th>
                                    <th>Duration (days)</th>
                                    <th>Features</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    renderSkeleton()
                                ) : (
                                    <AnimatePresence>
                                        {packages.map((pkg, index) => (
                                            <motion.tr
                                                key={pkg._id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                transition={{ duration: 0.3 }}
                                            >
                                                <td>{index + 1}</td>
                                                <td className="fw-semibold">{pkg.name}</td>
                                                <td>€{pkg.price}</td>
                                                <td>{pkg.duration}</td>
                                                <td>
                                                    <ul className="mb-0 small">
                                                        {pkg.features.map((feat, i) => {
                                                            if(i < 2){
                                                                return <li key={i}>{feat}</li>
                                                            }
                                                        })}
                                                    </ul>
                                                </td>
                                                <td>
                                                    <Link
                                                        to={`/admin/packages/${pkg._id}/edit`}
                                                        className="btn btn-outline-info btn-sm me-2"
                                                        title="Edit"
                                                    >
                                                        <FiEdit2 />
                                                    </Link>
                                                    <button
                                                        className="btn btn-outline-danger btn-sm"
                                                        onClick={() => deletePackage(pkg._id)}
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
                        {!loading && packages.length === 0 && (
                            <div className="text-center mt-4 text-muted">No packages found.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PackageList;
