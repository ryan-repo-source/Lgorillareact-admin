import React, { useEffect, useState } from 'react';
import api from '../helpers/api'
import { Link, useParams } from 'react-router-dom';

const Inquiry = () => {
    const { id } = useParams();
    const [inquiry, setInquiry] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInquiry = async () => {
            try {
                const response = await api.get(`/contact/${id}`, {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                });
                setInquiry(response.data.data);
            } catch (error) {
                console.error('Error fetching inquiry:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchInquiry();
    }, [id]);

    const formatDate = (date) => new Date(date).toLocaleString();

    if (loading) return <div className="Loading">Loading...</div>;
    if (!inquiry) return <div className="Loading">No data found.</div>;

    const { name, email, phone, subject, created_at, message } = inquiry;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Content Inquiries</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/contact-inq" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <div className="row justify-content-center">
                <div className="col-md-5">
                    <div className="card">
                        <div className="card-body">
                            <Link to="/admin/contact-inq" className='back-bnt'><i className='bx bx-arrow-back'></i> Back</Link>
                            <div className="table-responsive">
                                <table className="table table-nowrap mb-0">
                                    <tbody>
                                        {name && <tr><th scope="row">Name:</th><td>{name}</td></tr>}
                                        {email && <tr><th scope="row">Email:</th><td>{email}</td></tr>}
                                        {phone && <tr><th scope="row">Phone:</th><td>{phone}</td></tr>}
                                        {subject && <tr><th scope="row">Subject:</th><td>{subject}</td></tr>}
                                        {created_at && <tr><th scope="row">Submitted on:</th><td>{formatDate(created_at)}</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                            {message && (
                                <>
                                    <h4 className="card-title mb-3 mt-4">Message</h4>
                                    <p className="text-muted">{message}</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Inquiry;