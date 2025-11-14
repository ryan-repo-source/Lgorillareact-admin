import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../helpers/api';
import { Editor } from '@tinymce/tinymce-react';

const EditNews = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [news, setNews] = useState({ title: '', content: '', image_path: '' });
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const fetchNews = async () => {
            try {
                const response = await api.get(`/news/${id}`);
                setNews(response.data.data);
            } catch (error) {
                setErrorMessage('Failed to load news data.');
            }
        };
        fetchNews();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNews((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setNews((prev) => ({ ...prev, image_path: file }));
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        const formData = new FormData();
        formData.append('title', news.title);
        formData.append('content', news.content);
        if (news.image_path instanceof File) {
            formData.append('image_path', news.image_path);
        }

        try {
            await api.put(`/news/${id}`, formData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
            });
            setSuccessMessage('News updated successfully!');
            setTimeout(() => {
                navigate('/admin/news');
            }, 1500);
        } catch (error) {
            setErrorMessage('Error updating news.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">Edit News</h4>
                </div>
            </div>

            <Link to="/admin/news" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <div className="card shadow-sm col-8">
                <div className="card-body">
                    <form onSubmit={handleUpdate}>
                        {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                        {successMessage && <div className="msg-box green">{successMessage}</div>}

                        <div className="mb-3">
                            <label className="form-label">Title</label>
                            <input
                                type="text"
                                name="title"
                                value={news.title}
                                onChange={handleInputChange}
                                className="form-control"
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Content</label>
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
                            <label className="form-label">Image</label>
                            <input
                                type="file"
                                name="image_path"
                                onChange={handleFileChange}
                                className="form-control"
                                accept="image/*"
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Updating...' : 'Update News'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditNews;
