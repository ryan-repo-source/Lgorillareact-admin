// src/pages/EditParentCategory.jsx
import React, { useEffect, useState } from 'react';
import api from '../helpers/api';
import { useParams, useNavigate, Link } from 'react-router-dom';

const EditParentCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [parentCategory, setParentCategory] = useState(null);
  const [imgPreview, setImgPreview] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setParentCategory((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setParentCategory((prev) => ({ ...prev, image_path: file }));
      setImgPreview(URL.createObjectURL(file));
    }
  };

  const fetchParentCategoryDetails = async () => {
    try {
      const res = await api.get(`/parent-categories/${id}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
      });
      const data = res.data?.data || {};
      setParentCategory(data);
      if (data.image_path) {
        setImgPreview(`${process.env.REACT_APP_SITE_URI}/uploads/parent-categories/${data.image_path}`);
      }
    } catch (err) {
      setErrorMessage('Failed to fetch parent category details. Please try again.');
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const formData = new FormData();
      formData.set('name', parentCategory.name || '');
      formData.set('description', parentCategory.description || '');
      if (parentCategory.image_path instanceof File) {
        formData.set('image_path', parentCategory.image_path);
      }

      const res = await api.put(`/parent-categories/${id}`, formData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          // Let axios set Content-Type with boundary automatically
        },
      });

      if (res.status === 200) {
        setSuccessMessage('Parent category updated successfully!');
        setTimeout(() => navigate('/admin/parent-categories'), 1500);
      } else {
        setErrorMessage(res.data?.message || 'Failed to update parent category.');
      }
    } catch (err) {
      setErrorMessage('An error occurred while updating the parent category.');
    }
  };

  useEffect(() => {
    fetchParentCategoryDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!parentCategory) return <div className="Loading">Loading...</div>;

  return (
    <div className="container-fluid">
      <div className="row">
        <div className="col-12">
          <div className="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 className="mb-sm-0 font-size-18">Edit Parent Category</h4>
          </div>
        </div>
      </div>

      <Link to="/admin/parent-categories" className="back-btn">
        <img
          alt="Back"
          src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC"
        />{' '}
        Back
      </Link>

      <form onSubmit={handleUpdate}>
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-4">Parent Category Content</h4>

                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                {successMessage && <div className="msg-box green">{successMessage}</div>}

                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={parentCategory.name || ''}
                    onChange={handleInputChange}
                    className="form-control"
                    id="name"
                    placeholder="Enter parent category name"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label">Description</label>
                  <textarea
                    name="description"
                    value={parentCategory.description || ''}
                    onChange={handleInputChange}
                    className="form-control"
                    id="description"
                    rows="4"
                    placeholder="Enter description"
                  />
                </div>

                <button type="submit" className="btn btn-primary w-md">
                  Update Parent Category
                </button>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">
                <h4 className="card-title mb-4">Parent Category Image</h4>
                {imgPreview && (
                  <img
                    src={imgPreview}
                    alt="Preview"
                    className="img-fluid mb-3"
                    style={{ maxHeight: '300px' }}
                    onError={(e) => {
                      e.currentTarget.src = `${process.env.REACT_APP_SITE_URI}/uploads/placeholder.png`;
                    }}
                  />
                )}
                <input
                  type="file"
                  name="image_path"
                  onChange={handleFileChange}
                  className="form-control"
                  accept="image/*"
                />
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditParentCategory;
