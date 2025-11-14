import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import api from '../helpers/api';
import { Editor } from '@tinymce/tinymce-react';

const EditCMS = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState(null);
  const [imageFiles, setImageFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCmsContent = async () => {
      try {
        const response = await api.get(`/cms/get-cms-by-id/${id}`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        });

        if (response.data?.data) {
          setFormData(response.data.data);
        } else {
          setError('CMS content not found.');
        }
      } catch (err) {
        if (err.response?.status === 404) {
          setError('CMS content not found.');
        } else {
          setError('Failed to fetch CMS content.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCmsContent();
  }, [id]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setImageFiles({ ...imageFiles, [name]: files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(null);
    setError(null);

    const form = new FormData();

    // Append all fields
    for (const key in formData) {
      form.append(key, formData[key] ?? '');
    }

    // Append selected images
    for (const key in imageFiles) {
      form.append(key, imageFiles[key]);
    }

    try {
      await api.put(`/cms/update-cms/${id}`, form, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
      });
      setSuccess('CMS content updated successfully.');
       setTimeout(function() {
    navigate(-1);
  }, 2000);

    } catch (err) {
      setError('Failed to update CMS content.');
      console.error(err);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-danger">{error}</p>;
  if (!formData) return null;

  return (
    <div className="container">
      <h2>Edit CMS Page</h2>
      {success && <p className="text-success">{success}</p>}
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          {/* Required or Always-Shown Fields */}
          <div className="mb-3">
            <label>Page Name</label>
            <input
              type="text"
              name="page_name"
              value={formData.page_name || ''}
              onChange={handleInputChange}
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label>Page Slug</label>
            <input
              type="text"
              name="page_slug"
              value={formData.page_slug || ''}
              className="form-control"
              disabled
            />
          </div>

          {/* Conditionally show optional fields */}
          {formData.title != null && (
            <div className="mb-3">
              <label>Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="form-control"
              />
            </div>
          )}

          {formData.subtitle != null && (
            <div className="mb-3">
              <label>Subtitle</label>
              <input
                type="text"
                name="subtitle"
                value={formData.subtitle}
                onChange={handleInputChange}
                className="form-control"
              />
            </div>
          )}

          {formData.text1 != null && (
            <div className="mb-3">
              <label>Text 1</label>
              <Editor
                apiKey="jjoezv7zjhdqr8rlsyfxlcrfp36kxt1fx0aaeboyoucksasy"
                value={formData.text1}
                onEditorChange={(content) => {
                  setFormData({ ...formData, text1: content });
                }}
                init={{
                  height: 400,
                  menubar: true,
                  plugins: [
                    'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
                    'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
                    'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
                  ],
                  toolbar: 'undo redo | blocks | ' +
                    'bold italic forecolor | alignleft aligncenter ' +
                    'alignright alignjustify | bullist numlist outdent indent | ' +
                    'removeformat | help',
                  content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
                }}
              />
            </div>
          )}

          {/* Image file inputs — show only if image path exists */}
          {[1, 2, 3, 4, 5, 6].map((num) =>
            formData[`image${num}`] ? (
              <div className="mb-3" key={`image${num}`}>
                <label>Image {num}</label>
                <input
                  type="file"
                  name={`image${num}`}
                  onChange={handleFileChange}
                  className="form-control"
                />
                <div className="mt-2">
                  <img
                    src={`${process.env.REACT_APP_UPLOAD_URI}/${formData[`image${num}`]}`}
                    alt={`Current Image ${num}`}
                    style={{ width: '150px', height: 'auto' }}
                  />
                </div>
              </div>
            ) : null
          )}

        <button className="btn btn-primary" type="submit">
          Save
        </button>
      </form>
          </div>
  );
};

export default EditCMS;
