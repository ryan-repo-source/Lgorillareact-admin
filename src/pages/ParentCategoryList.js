import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';

const ParentCategoryList = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const response = await api.get(`/parent-categories`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      setCategories(response.data.data || []);
    } catch (error) {
      console.error('Error fetching parent categories:', error?.message || error);
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this parent category?');
    if (!confirmDelete) return;
    try {
      await api.delete(`/parent-categories/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (error) {
      console.error('Error deleting parent category:', error?.message || error);
    }
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderSkeleton = () =>
    Array.from({ length: 4 }).map((_, i) => (
      <tr key={i}>
        <td className="placeholder-glow"><span className="placeholder col-6" /></td>
        <td className="placeholder-glow"><span className="placeholder col-4" style={{ height: '40px', display: 'block' }} /></td>
        <td className="placeholder-glow"><span className="placeholder col-7" /></td>
        <td className="placeholder-glow"><span className="placeholder col-3" /></td>
      </tr>
    ));

  return (
    <div className="container-fluid">
      <div className="row mb-3">
        <div className="col-12 d-flex justify-content-between align-items-center">
          <h4 className="mb-0 font-size-18">Parent Category Management</h4>
          <Link to="/admin/add-parent-category" className="btn btn-primary shadow-sm">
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
                  <th>Name</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  renderSkeleton()
                ) : (
                  <AnimatePresence>
                    {categories.map((category, index) => (
                      <motion.tr
                        key={category._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3 }}
                      >
                        <td>{index + 1}</td>
                        <td className="p-1">
                          <img
                            src={`${process.env.REACT_APP_SITE_URI}/uploads/parent-categories/${category.image_path}`}
                            alt="Parent Category"
                            className="img-thumbnail"
                            style={{ maxWidth: '50px', borderRadius: '8px' }}
                            onError={(e) => {
                              e.currentTarget.src = `${process.env.REACT_APP_SITE_URI}/uploads/placeholder.png`;
                            }}
                          />
                        </td>
                        <td className="h6">{category.name}</td>
                        <td>
                          <Link
                            to={`/admin/parent-category/${category._id}/edit`}
                            className="btn btn-outline-info btn-sm me-2"
                            title="Edit"
                          >
                            <FiEdit2 />
                          </Link>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => deleteCategory(category._id)}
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

            {!loading && categories.length === 0 && (
              <div className="text-center mt-4 text-muted">No parent categories found.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentCategoryList;
