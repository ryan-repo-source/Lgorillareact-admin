import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const BlogList = () => {
    const [blogs, setBlogs] = useState([]);

    const fetchBlogs = async () => {
        try {
            const res = await api.get('/blogs');
            setBlogs(res.data.data);
        } catch (error) {
            console.error('Failed to fetch blogs.');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this blog?')) return;
        try {
            await api.delete(`/blogs/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setBlogs((prev) => prev.filter((blog) => blog._id !== id));
        } catch {
            console.error('Failed to delete blog.');
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    return (
        <div className="container-fluid">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="mb-0">Blog List</h4>
                <Link to="/admin/add-blogs" className="btn btn-primary">Add New</Link>
            </div>

            <div className="card shadow-sm">
                <div className="card-body table-responsive">
                    <table className="table table-hover align-middle">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Image</th>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {blogs.map((blog, index) => (
                                <tr key={blog._id}>
                                    <td>{index + 1}</td>
                                    <td>
                                        <img src={`${process.env.REACT_APP_SITE_URI}/uploads/blogs/${blog.image}`} alt="" style={{ width: '50px', borderRadius: '5px' }} />
                                    </td>
                                    <td>{blog.title}</td>
                                    <td>
                                        {blog.author.first_name} {blog.author.last_name} <sup>({blog.author.role == 0 ? 'Admin' : 'Sub-Admin'})</sup></td>
                                    <td>
                                        <Link to={`/admin/blogs/${blog._id}/edit`} className="btn btn-outline-info btn-sm me-2">
                                            <FiEdit2 />
                                        </Link>
                                        <button onClick={() => handleDelete(blog._id)} className="btn btn-outline-danger btn-sm">
                                            <FiTrash2 />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {blogs.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center text-muted">No blogs found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default BlogList;
