import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const CountryList = () => {
    const [countries, setCountries] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCountries = async () => {
        try {
            const response = await api.get('/countries', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setCountries(response.data.data);
        } catch (error) {
            console.error('Error fetching countries:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteCountry = async (id) => {
        if (!window.confirm('Are you sure you want to delete this country?')) return;
        try {
            await api.delete(`/countries/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setCountries(prev => prev.filter(country => country._id !== id));
        } catch (error) {
            console.error('Error deleting country:', error);
        }
    };

    useEffect(() => {
        fetchCountries();
    }, []);

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">Country List</h4>
                    <Link to="/admin/add-country" className="btn btn-primary">Add New</Link>
                </div>
            </div>

            <div className="card shadow-sm">
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="table table-striped">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Flag</th>
                                    <th>Name</th>
                                    <th>Code</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5">Loading...</td></tr>
                                ) : countries.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center">No countries found</td></tr>
                                ) : (
                                    countries.map((country, index) => (
                                        <tr key={country._id}>
                                            <td>{index + 1}</td>
                                            <td>
                                                <img
                                                    src={`${process.env.REACT_APP_SITE_URI}/uploads/flags/${country.flag_image}`}
                                                    alt="Flag"
                                                    style={{ width: '40px', height: 'auto' }}
                                                />
                                            </td>
                                            <td>{country.name}</td>
                                            <td>{country.code}</td>
                                            <td>
                                                <Link to={`/admin/countries/${country._id}/edit`} className="btn btn-sm btn-outline-info me-2">
                                                    <FiEdit2 />
                                                </Link>
                                                <button className="btn btn-sm btn-outline-danger" onClick={() => deleteCountry(country._id)}>
                                                    <FiTrash2 />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CountryList;