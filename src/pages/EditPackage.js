import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../helpers/api';

const EditPackage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        price: '',
        duration: '',
        features: []
    });
    const [newFeature, setNewFeature] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const fetchPackage = async () => {
            try {
                const res = await api.get(`/packages/${id}`);
                const { name, price, duration, features } = res.data.data;
                setForm({ name, price, duration, features });
            } catch (err) {
                setErrorMessage('Failed to fetch package.');
            } finally {
                setLoading(false);
            }
        };

        fetchPackage();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleAddFeature = () => {
        const trimmed = newFeature.trim();
        if (trimmed && !form.features.includes(trimmed)) {
            setForm(prev => ({
                ...prev,
                features: [...prev.features, trimmed]
            }));
            setNewFeature('');
        }
    };

    const removeFeature = (feature) => {
        setForm(prev => ({
            ...prev,
            features: prev.features.filter(f => f !== feature)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setErrorMessage('');
        setSuccessMessage('');

        try {
            await api.put(`/packages/${id}`, form);
            setSuccessMessage('Package updated successfully!');
            setTimeout(() => navigate('/admin/packages'), 1500);
        } catch (error) {
            setErrorMessage('Failed to update package.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="container-fluid">Loading package...</div>;
    }

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 font-size-18">Edit Package</h4>
                </div>
            </div>

            <Link to="/admin/packages" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <div className="card shadow-sm col-8">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                        {successMessage && <div className="msg-box green">{successMessage}</div>}

                        <div className="mb-3">
                            <label className="form-label">Name</label>
                            <input type="text" name="name" value={form.name} onChange={handleChange} className="form-control" required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Price</label>
                            <input type="number" name="price" value={form.price} onChange={handleChange} className="form-control" required />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Duration (days)</label>
                            <input type="number" name="duration" value={form.duration} onChange={handleChange} className="form-control" required />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Features</label>
                            <div className="d-flex mb-2">
                                <input
                                    type="text"
                                    value={newFeature}
                                    onChange={(e) => setNewFeature(e.target.value)}
                                    className="form-control me-2"
                                    placeholder="Add a feature"
                                />
                                <button type="button" onClick={handleAddFeature} className="btn btn-outline-primary btn-sm">Add</button>
                            </div>
                            <div className="d-flex flex-wrap gap-2">
                                {form.features.map((feature, idx) => (
                                    <span key={idx} className="badge custom-badge">
                                        {feature}
                                        <button
                                            type="button"
                                            onClick={() => removeFeature(feature)}
                                            className="remove-btn"
                                            title="Remove"
                                        >
                                            &times;
                                        </button>
                                    </span>
                                ))}
                            </div>
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={saving}>
                            {saving ? 'Updating...' : 'Update Package'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditPackage;
