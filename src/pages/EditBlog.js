import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../helpers/api';
import { Editor } from '@tinymce/tinymce-react';

const EditBlog = () => {
    const { id } = useParams();
    const [blog, setBlog] = useState({ title: '', content: '', image: null });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ success: '', error: '' });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                const res = await api.get(`/blogs/${id}`);
                setBlog(res.data.data);
            } catch {
                setMessage({ error: 'Failed to fetch blog.' });
            }
        };
        fetchBlog();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setBlog((prev) => ({ ...prev, [name]: value }));
    };

    const handleEditorChange = (content) => {
        setBlog((prev) => ({ ...prev, content }));
    };

    const handleFileChange = (e) => {
        setBlog((prev) => ({ ...prev, image: e.target.files[0] }));
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ success: '', error: '' });

        const formData = new FormData();
        formData.append('title', blog.title);
        formData.append('content', blog.content);
        if (blog.image instanceof File) formData.append('image', blog.image);

        try {
            await api.put(`/blogs/${id}`, formData, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setMessage({ success: 'Blog updated successfully!' });
            setTimeout(() => navigate('/admin/blogs'), 1500);
        } catch {
            setMessage({ error: 'Failed to update blog.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <h4 className="mb-3">Edit Blog</h4>
            <Link to="/admin/blogs" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>
            <div className="card shadow-sm col-8">
                <div className="card-body">
                    {message.error && <div className="alert alert-danger">{message.error}</div>}
                    {message.success && <div className="alert alert-success">{message.success}</div>}
                    <form onSubmit={handleUpdate}>
                        <div className="mb-3">
                            <label className="form-label">Title</label>
                            <input type="text" name="title" value={blog.title} onChange={handleChange} className="form-control" />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Content</label>
                            <Editor
                                apiKey="jjoezv7zjhdqr8rlsyfxlcrfp36kxt1fx0aaeboyoucksasy"
                                initialValue={blog.content}
                                init={{ plugins: "link image code", toolbar: "undo redo | bold italic | alignleft aligncenter alignright | code" }}
                                onBlur={(e, editor) => handleEditorChange(editor.getContent())}
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Image</label>
                            <img src={`${process.env.REACT_APP_SITE_URI}uploads/blogs/${blog.image}`} className='mb-3 d-block' width={200} />
                            <input type="file" accept="image/*" onChange={handleFileChange} className="form-control" />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Updating...' : 'Update Blog'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditBlog;
