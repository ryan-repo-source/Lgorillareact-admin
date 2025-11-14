import React, { useState } from 'react';
import api from '../helpers/api';
import { Link, useNavigate } from 'react-router-dom';

const AddPackage = () => {
    const [form, setForm] = useState({
        name: '',
        price: '',
        duration: '',
        features: ['']
    });
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleFeatureChange = (index, value) => {
        const updatedFeatures = [...form.features];
        updatedFeatures[index] = value;
        setForm(prev => ({ ...prev, features: updatedFeatures }));
    };

    const addFeatureField = () => {
        setForm(prev => ({ ...prev, features: [...prev.features, ''] }));
    };

    const removeFeatureField = (index) => {
        const updatedFeatures = form.features.filter((_, i) => i !== index);
        setForm(prev => ({ ...prev, features: updatedFeatures }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        // Trim empty features
        const filteredFeatures = form.features.map(f => f.trim()).filter(f => f !== '');

        try {
            await api.post('/packages', { ...form, features: filteredFeatures });
            setSuccessMessage('Package added successfully!');
            setTimeout(() => navigate('/admin/packages'), 2000);
        } catch (error) {
            setErrorMessage('Failed to add package.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 font-size-18">Add Package</h4>
                </div>
            </div>
            <Link to="/admin/packages" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>
            <div className="card shadow-sm col-12 col-md-8">
                <div className="card-body">
                    <form onSubmit={handleSubmit}>
                        {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
                        {successMessage && <div className="alert alert-success">{successMessage}</div>}

                        <div className="mb-3">
                            <label className="form-label">Package Name</label>
                            <input
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Price ($)</label>
                            <input
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>
                        <div className="mb-3">
                            <label className="form-label">Duration (days)</label>
                            <input
                                type="number"
                                name="duration"
                                value={form.duration}
                                onChange={handleChange}
                                className="form-control"
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Features</label>
                            {form.features.map((feature, index) => (
                                <div className="input-group mb-2" key={index}>
                                    <input
                                        type="text"
                                        value={feature}
                                        onChange={(e) => handleFeatureChange(index, e.target.value)}
                                        className="form-control"
                                        placeholder={`Feature ${index + 1}`}
                                        required
                                    />
                                    {form.features.length > 1 && (
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger"
                                            onClick={() => removeFeatureField(index)}
                                            title="Remove"
                                        >
                                            &times;
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button type="button" className="btn btn-outline-primary btn-sm" onClick={addFeatureField}>
                                + Add Feature
                            </button>
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Package'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddPackage;
