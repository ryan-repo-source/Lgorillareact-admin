import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../helpers/api';
import { motion, AnimatePresence } from 'framer-motion';

const EditMember = () => {
    const { id } = useParams();
    const [member, setMember] = useState(null);
    const [passwords, setPasswords] = useState({ newPassword: '', confirmPassword: '' });
    const [message, setMessage] = useState({ text: '', color: '' });

    useEffect(() => {
        const fetchMember = async () => {
            try {
                const response = await api.get(`/stats/analytics/members/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                setMember(response.data.member);
            } catch {
                showMessage('Failed to fetch member data.', 'red');
            }
        };

        fetchMember();
    }, [id]);

    const handleChange = (e) => {
        setPasswords((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setMember((prev) => ({ ...prev, [name]: value }));
    };

    const updateMember = async (e) => {
        e.preventDefault();
        try {
            const response = await api.put(
                `/stats/analytics/members/${id}`,
                member,
                {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                }
            );

            if (response.data.success) {
                showMessage('Member updated successfully.', 'green');
            } else {
                showMessage(response.data.message || 'Failed to update member.', 'red');
            }
        } catch (err) {
            showMessage(err.response?.data?.message || 'Failed to update member.', 'red');
        }
    };

    const updatePassword = async (e) => {
        e.preventDefault();

        if (passwords.newPassword !== passwords.confirmPassword) {
            showMessage('Passwords do not match.', 'red');
            return;
        }

        try {
            const response = await api.put(
                `/stats/analytics/members/${id}/change-password`,
                { newPassword: passwords.newPassword },
                { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
            );

            if (response.data.success) {
                showMessage('Password updated successfully.', 'green');
                setPasswords({ newPassword: '', confirmPassword: '' });
            } else {
                showMessage(response.data.message || 'Failed to update password.', 'red');
            }
        } catch (err) {
            showMessage(err.response?.data?.message || 'Failed to update password.', 'red');
        }
    };

    const showMessage = (text, color) => {
        setMessage({ text, color });
        setTimeout(() => setMessage({ text: '', color: '' }), 4000);
    };

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-flex align-items-center justify-content-between">
                        <h4 className="mb-0 font-size-18">Edit Member</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/members" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <AnimatePresence>
                {message.text && (
                    <motion.div
                        key="msg"
                        className={`alert ${message.color === 'green' ? 'alert-success' : 'alert-danger'} mt-3`}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        {message.text}
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div
                className="row justify-content-center"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <div className="col-xl-6">
                    <motion.div className="card">
                        <div className="card-body">
                            <h4 className="card-title mb-4">Update Profile</h4>
                            {member && (
                                <form onSubmit={updateMember}>
                                    <div className="mb-3">
                                        <label className="form-label">Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="name"
                                            value={member.name || ''}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Email</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={member.email || ''}
                                            disabled
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Phone</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="phone"
                                            value={member.phone || ''}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Whatsapp</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="whatsapp"
                                            value={member.whatsapp || ''}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Address</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="address"
                                            value={member.address || ''}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Website</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="website"
                                            value={member.website || ''}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label">Bio</label>
                                        <textarea
                                            className="form-control"
                                            name="bio"
                                            onChange={handleInputChange}
                                        >{member.bio || ''}</textarea>
                                    </div>
                                    <button type="submit" className="btn btn-primary w-100">Update Member</button>
                                </form>
                            )}
                        </div>
                    </motion.div>
                </div>
                <div className="col-xl-6">
                    <motion.div className="card">
                        <div className="card-body">
                            <h5 className="mt-4 mb-3">Set New Password</h5>
                            <form onSubmit={updatePassword}>
                                <div className="mb-3">
                                    <label className="form-label">New Password</label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        className="form-control"
                                        value={passwords.newPassword}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Confirm Password</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className="form-control"
                                        value={passwords.confirmPassword}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <button type="submit" className="btn btn-primary w-100">Update Password</button>
                            </form>
                        </div>
                    </motion.div>
                </div>

            </motion.div >
        </div >
    );
};

export default EditMember;