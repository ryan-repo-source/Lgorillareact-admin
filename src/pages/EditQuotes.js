import React, { useEffect, useState } from 'react';
import api from '../helpers/api'
import { Link, useParams } from 'react-router-dom';

const EditQuote = () => {
    const { id } = useParams();
    const [quote, setQuote] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuote();
    }, [id]);

    const fetchQuote = async () => {
        try {
            const response = await api.get(`/quotes/get/${id}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });
            setQuote(response.data);
        } catch (error) {
            console.error('Error fetching quote:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => new Date(date).toLocaleString();

    if (loading) {
        return <div className="Loading">Loading...</div>;
    }

    if (!quote) {
        return <div className="text-center my-5">No data found.</div>;
    }

    const {
        name,
        phone,
        selectedQuote,
        selectOptions,
        additionalFields,
        additional_comments,
        brand,
        brandname,
        brandcolor,
        bowlertype,
        balltype,
        grit_text,
        axispointone,
        axispointtwo,
        plugselect,
        resurface,
        newinterchangeable,
        serviceDetails,
        pricingOptions,
        createdAt,
        ballweight,
    } = quote;

    return (
        <div className="container-fluid">
            <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                <h4 className="mb-sm-0 font-size-18">View Quote</h4>
                <Link to="/admin/quotes" className='back-bnt'>
                    <i className="bx bx-arrow-back"></i> Back
                </Link>
            </div>

            <Link to="/admin/blogs" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <div className='row'>
                <div className='col-md-6'>
                    {/* Quote Details */}
                    <div className="card mb-4 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Quote Information</h5>
                        </div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table className="table table-striped table-bordered">
                                    <tbody>
                                        {name && (
                                            <tr>
                                                <th>Name:</th>
                                                <td>{name}</td>
                                            </tr>
                                        )}
                                        {phone && (
                                            <tr>
                                                <th>Phone:</th>
                                                <td>{phone}</td>
                                            </tr>
                                        )}
                                        {selectedQuote && (
                                            <tr>
                                                <th>Selected Quote:</th>
                                                <td>{selectedQuote}</td>
                                            </tr>
                                        )}
                                        {selectOptions && (
                                            <tr>
                                                <th>Select Options:</th>
                                                <td>{selectOptions}</td>
                                            </tr>
                                        )}
                                        {brand && (
                                            <tr>
                                                <th>Brand:</th>
                                                <td>{brand}</td>
                                            </tr>
                                        )}
                                        {brandname && (
                                            <tr>
                                                <th>Brand Name:</th>
                                                <td>{brandname}</td>
                                            </tr>
                                        )}
                                        {brandcolor && (
                                            <tr>
                                                <th>Brand Color:</th>
                                                <td>{brandcolor}</td>
                                            </tr>
                                        )}
                                        {bowlertype && (
                                            <tr>
                                                <th>Bowler Type:</th>
                                                <td>{bowlertype}</td>
                                            </tr>
                                        )}
                                        {balltype && (
                                            <tr>
                                                <th>Ball Type:</th>
                                                <td>{balltype}</td>
                                            </tr>
                                        )}
                                        {ballweight && (
                                            <tr>
                                                <th>Ball Wieght:</th>
                                                <td>{ballweight} kg</td>
                                            </tr>
                                        )}
                                        {grit_text && (
                                            <tr>
                                                <th>Or to grit:</th>
                                                <td>{grit_text}</td>
                                            </tr>
                                        )}
                                        {axispointone && (
                                            <tr>
                                                <th>Axis Point One:</th>
                                                <td>{axispointone}</td>
                                            </tr>
                                        )}
                                        {axispointtwo && (
                                            <tr>
                                                <th>Axis Point Two:</th>
                                                <td>{axispointtwo}</td>
                                            </tr>
                                        )}
                                        {createdAt && (
                                            <tr>
                                                <th>Created At:</th>
                                                <td>{formatDate(createdAt)}</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                    {/* Service Details */}
                    <div className="card mb-4 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Service Details</h5>
                        </div>
                        <div className="card-body">
                            {serviceDetails ? (
                                <ul className="list-group list-group-flush">
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Is Drilling:</strong>
                                        {serviceDetails.isDrilling ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Fingertip:</strong>
                                        <span>{serviceDetails.fingertip || 'Not Available'}</span>
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Is Interchangeable:</strong>
                                        {serviceDetails.isInterchange ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Grip:</strong>
                                        <span>{serviceDetails.grip || 'Not Available'}</span>
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Inserts:</strong>
                                        {serviceDetails.inserts ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Slug:</strong>
                                        {serviceDetails.slug ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Thumb:</strong>
                                        {serviceDetails.thumb ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Axis Point:</strong>
                                        {serviceDetails.axisPoint ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                </ul>
                            ) : (
                                <p>No service details available.</p>
                            )}
                        </div>
                    </div>
                </div>
                <div className='col-md-6'>
                    <div className="card mb-4 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Pricing Options</h5>
                        </div>
                        <div className="card-body">
                            {pricingOptions ? (
                                <ul className="list-group list-group-flush">
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Pricing:</strong>
                                        {pricingOptions.pricing ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                    <li className="list-group-item d-flex justify-content-between align-items-center">
                                        <strong>Order:</strong>
                                        {pricingOptions.order ? (
                                            <span className="badge bg-success">Yes</span>
                                        ) : (
                                            <span className="badge bg-danger">No</span>
                                        )}
                                    </li>
                                </ul>
                            ) : (
                                <p>No pricing options available.</p>
                            )}
                        </div>
                    </div>
                    {/* Additional Details */}
                    <div className="card mb-4 shadow-sm">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Additional Details</h5>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <p className='list-group-item d-flex justify-content-between align-items-center'>
                                    <strong>Additional Comments:</strong>
                                    {additional_comments ? (
                                        <span>{additional_comments}</span>
                                    ) : (
                                        <span className="text-muted">Not Available</span>
                                    )}
                                </p>

                                <p className='list-group-item d-flex justify-content-between align-items-center'>
                                    <strong>Plug Select:</strong>
                                    {plugselect ? (
                                        <span>{plugselect}</span>
                                    ) : (
                                        <span className="text-muted">Not Available</span>
                                    )}
                                </p>

                                <p className='list-group-item d-flex justify-content-between align-items-center'>
                                    <strong>Resurface:</strong>
                                    {resurface ? (
                                        <span>{resurface}</span>
                                    ) : (
                                        <span className="text-muted">Not Available</span>
                                    )}
                                </p>

                                <p className='list-group-item d-flex justify-content-between align-items-center'>
                                    <strong>New Interchangeable:</strong>
                                    {newinterchangeable ? (
                                        <span>{newinterchangeable}</span>
                                    ) : (
                                        <span className="text-muted">Not Available</span>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                    {/* Pricing Options */}
                    <div className='card'>
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Additional Fields</h5>
                        </div>
                        {additionalFields && additionalFields.length > 0 ? (
                            <div className="table-responsive card-body">
                                <table className="table table-bordered table-striped m-0">
                                    <thead className='bg-primary text-white'>
                                        <tr>
                                            {Object.keys(additionalFields[0]).map((key) => (
                                                <th key={key}>{key.split('-')[0]}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {additionalFields.map((field, index) => (
                                            <tr key={index}>
                                                {Object.values(field).map((value, cellIndex) => (
                                                    <td key={cellIndex}>{value}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className='p-3'>No additional fields available.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EditQuote;