import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const NewsList = () => {
    const [newsList, setNewsList] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNews = async () => {
        try {
            const response = await api.get('/news');
            setNewsList(response.data.data || []);
        } catch (error) {
            console.error('Error fetching news:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteNews = async (id) => {
        if (!window.confirm('Are you sure you want to delete this news item?')) return;
        try {
            await api.delete(`/news/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setNewsList(prev => prev.filter(item => item._id !== id));
        } catch (error) {
            console.error('Error deleting news:', error);
        }
    };

    useEffect(() => {
        fetchNews();
    }, []);

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">News Management</h4>
                    <Link to="/admin/add-news" className="btn btn-primary shadow-sm">
                        Add News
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
                                    <tr><td colSpan="5" className="text-center">Loading...</td></tr>
                                ) : (
                                    newsList.map((item, index) => (
                                        <tr key={item._id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                {item.image_path && (
                                                    <img
                                                        src={`${process.env.REACT_APP_SITE_URI}/uploads/news/${item.image_path}`}
                                                        alt="news"
                                                        style={{ width: '50px', borderRadius: '6px' }}
                                                    />
                                                )}
                                            </td>
                                            <td>{item.title}</td>
                                            <td>
                                                <Link to={`/admin/news/${item._id}/edit`} className="btn btn-outline-info btn-sm me-2">
                                                    <FiEdit2 />
                                                </Link>
                                                <button className="btn btn-outline-danger btn-sm" onClick={() => deleteNews(item._id)}>
                                                    <FiTrash2 />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                        {!loading && newsList.length === 0 && (
                            <div className="text-center text-muted mt-4">No news items found.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewsList;
