import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api'

const Banner = () => {
    const [banners, setBanners] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch all banners
    const fetchBanners = async () => {
        try {
            const response = await api.get(`/banner/get-banners`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setBanners(response.data.data || []); // Ensure data is accessed properly
        } catch (error) {
            console.error('Error fetching banners:', error.message);
        } finally {
            setLoading(false);
        }
    };

    // Delete a banner
    const deleteBanner = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this banner?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/banner/delete-banner/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setBanners((prev) => prev.filter((banner) => banner._id !== id)); // Update state directly
        } catch (error) {
            console.error('Error deleting banner:', error.message);
        }
    };

    // Load banners on component mount
    useEffect(() => {
        fetchBanners();
    }, []);

    // Render loading state
    if (loading) {
        return <div className="Loading">Loading...</div>;
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Banner Management</h4>
                        <Link
                            to="/admin/add-banner"
                            className="btn btn-primary waves-effect waves-light"
                        >
                            Add New
                        </Link>
                    </div>
                </div>
            </div>

            <div className="row">
                <div className="col-12">
                    <div className="card">
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-editable table-nowrap align-middle table-edits">
                                    <thead>
                                        <tr>
                                            <th>ID</th>
                                            <th>Image</th>
                                            <th>Title</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {banners.map((banner, index) => (
                                            <tr key={banner.id}>
                                                <td>{index + 1}</td>
                                                <td>
                                                    <img
                                                        src={`${process.env.REACT_APP_UPLOAD_URI}/${banner.image_path}`}
                                                        alt="Banner"
                                                    />
                                                </td>
                                                <td>{banner.title}</td>
                                                <td>
                                                    <Link
                                                        to={`/admin/banner/${banner.id}/edit`}
                                                        className="btn btn-outline-secondary btn-sm edit"
                                                        title="Edit"
                                                    >
                                                        <i className="fas fa-pencil-alt" />
                                                    </Link>
                                                    <button
                                                        className="btn btn-outline-danger ml-2 btn-sm trash"
                                                        onClick={() => deleteBanner(banner.id)}
                                                        title="Delete"
                                                    >
                                                        <i className="fas fa-trash-alt" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {banners.length === 0 && (
                                    <div className="text-center mt-3">No banners found</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Banner;
