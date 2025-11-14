import React, { useState } from 'react';
import api from '../helpers/api'
import { Link, useNavigate } from 'react-router-dom';

const AddCountry = () => {
    const [country, setCountry] = useState({ name: '', flag_image: '' });
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setCountry((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setCountry((prev) => ({ ...prev, flag_image: file }));
        }
    };

    const handleAddCountry = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');
        setSuccessMessage('');

        const formData = new FormData();
        formData.append('name', country.name);
        formData.append('code', country.code);
        formData.append('flag_image', country.flag_image);

        try {
            const response = await api.post(
                `/countries`,
                formData,
                { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
            );
            setSuccessMessage('Country added successfully!');
            setTimeout(() => {
                navigate('/admin/countries');
            }, 2000);
        } catch (error) {
            setErrorMessage('An error occurred while adding the country.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 font-size-18">Add Country</h4>
                </div>
            </div>

            <Link to="/admin/countries" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <div className="card shadow-sm col-8">
                <div className="card-body">
                    <form onSubmit={handleAddCountry}>
                        {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                        {successMessage && <div className="msg-box green">{successMessage}</div>}

                        <div className="mb-3">
                            <label htmlFor="name" className="form-label">
                                Country Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={country.name}
                                onChange={handleInputChange}
                                className="form-control"
                                id="name"
                                placeholder="Enter country name"
                            />
                        </div>

                        <div className="mb-3">
                            <label htmlFor="name" className="form-label">
                                Country Code
                            </label>
                            <input
                                type="text"
                                name="code"
                                value={country.code}
                                onChange={handleInputChange}
                                className="form-control"
                                id="name"
                                placeholder="Enter country code"
                            />
                        </div>

                        <div className="mb-3">
                            <label htmlFor="flag_image" className="form-label">
                                Flag Image
                            </label>
                            <input
                                type="file"
                                name="flag_image"
                                onChange={handleFileChange}
                                className="form-control"
                                accept="image/*"
                            />
                        </div>

                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Adding...' : 'Add Country'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddCountry;
