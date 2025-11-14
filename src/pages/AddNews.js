import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Editor } from '@tinymce/tinymce-react';
import api from '../helpers/api';

const AddNews = () => {
    const [news, setNews] = useState({ title: '', content: '', image_path: '' });
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setNews((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNews((prev) => ({ ...prev, image_path: file }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formData = new FormData();
        formData.append('title', news.title);
        formData.append('content', news.content);
        formData.append('image_path', news.image_path);

        try {
            await api.post('/news', formData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setSuccessMessage('News added successfully');
            setTimeout(() => navigate('/admin/news'), 1500);
        } catch (error) {
            setErrorMessage('Error adding news');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <h4 className="mb-3">Add News</h4>
            <div className="card col-8">
                <div className="card-body">
                    {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
                    {successMessage && <div className="alert alert-success">{successMessage}</div>}
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label>Title</label>
                            <input type="text" name="title" value={news.title} onChange={handleChange} className="form-control" />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Description</label>
                            <Editor
                                id="news-editor"
                                apiKey="jjoezv7zjhdqr8rlsyfxlcrfp36kxt1fx0aaeboyoucksasy"
                                initialValue={news.content || ''}
                                init={{
                                    plugins: 'link image code',
                                    toolbar: 'undo redo | bold italic | alignleft aligncenter alignright | code',
                                }}
                                onBlur={(e, editor) => {
                                    setNews(prev => ({ ...prev, content: editor.getContent() }));
                                }}
                            />
                        </div>
                        <div className="mb-3">
                            <label>Image</label>
                            <input type="file" name="image_path" onChange={handleFileChange} className="form-control" />
                        </div>
                        <button className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save News'}</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddNews;