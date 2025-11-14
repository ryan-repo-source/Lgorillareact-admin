import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../helpers/api'
import { motion, AnimatePresence } from 'framer-motion';
import $ from 'jquery';

const EditUser = () => {
    const { id } = useParams();
    const [user, setUser] = useState(null);
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [message, setMessage] = useState({ text: '', color: '' });

    const handleInputChange = (e) => {
        setUser((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePasswordChange = (e) => {
        setPasswords((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const fetchUserData = async () => {
        try {
            const response = await api.get(`user/auth/user/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setUser(response.data.data);
        } catch {
            showMessage('Failed to fetch user data.', 'red');
        }
    };

    useEffect(() => {
        fetchUserData();
    }, [id]);

    const updateUser = async (e) => {
        e.preventDefault();
        try { 
            const response = await api.put(
                `user/auth/user/${id}`,
                user,
                {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                }
            );
            if (response.data.status === '200') {
                showMessage('User updated successfully.', 'green');
                localStorage.setItem('user_data', JSON.stringify(user));
                window.dispatchEvent(new Event("userDataUpdated"));
            } else {
                showMessage(response.data.message, 'red');
            }
        } catch {
            showMessage('Failed to update user data.', 'red');
        }
    };

    const changePassword = async (e) => {
        e.preventDefault();
        if (passwords.newPassword !== passwords.confirmPassword) {
            showMessage('New password and confirm password do not match.', 'red');
            return;
        }
        try {
            const response = await api.post(
                `/auth/user/${id}/change-password`,
                {
                    currentPassword: passwords.currentPassword,
                    newPassword: passwords.newPassword,
                },
                {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                }
            );

            if (response.data.status === '200') {
                showMessage('Password changed successfully.', 'green');
                setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
            } else {
                showMessage(response.data.message, 'red');
            }
        } catch (error) {
            showMessage(error.response?.data?.message || 'Failed to change password.', 'red');
        }
    };

    const showMessage = (text, color) => {
        setMessage({ text, color });
        setTimeout(() => setMessage({ text: '', color: '' }), 4000);
    };

    if (!user) return <div className="text-center mt-5">Loading...</div>;

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-flex align-items-center justify-content-between">
                        <h4 className="mb-0 font-size-18">Edit User</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/users/1" className="back-btn">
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
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="row justify-content-center"
            >
                <div className="col-xl-6">
                    <motion.div className="card" whileHover={{ scale: 1.02 }}>
                        <div className="card-body">
                            <h4 className="card-title mb-4">Edit {user.first_name}'s Profile</h4>
                            <form onSubmit={updateUser}>
                                <div className="mb-3">
                                    <label className="form-label">First Name</label>
                                    <input type="text" className="form-control" name="first_name" value={user.first_name} onChange={handleInputChange} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Last Name</label>
                                    <input type="text" className="form-control" name="last_name" value={user.last_name} onChange={handleInputChange} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Email</label>
                                    <input type="email" className="form-control" name="email" value={user.email} onChange={handleInputChange} />
                                </div>
                                <button className="btn btn-primary w-100">Update</button>
                            </form>
                        </div>
                    </motion.div>
                </div>

                <div className="col-xl-4">
                    <motion.div className="card" whileHover={{ scale: 1.02 }}>
                        <div className="card-body">
                            <h4 className="card-title mb-4">Change Password</h4>
                            <form onSubmit={changePassword}>
                                <div className="mb-3">
                                    <label className="form-label">Current Password</label>
                                    <input type="password" className="form-control" name="currentPassword" value={passwords.currentPassword} onChange={handlePasswordChange} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">New Password</label>
                                    <input type="password" className="form-control" name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label">Confirm Password</label>
                                    <input type="password" className="form-control" name="confirmPassword" value={passwords.confirmPassword} onChange={handlePasswordChange} />
                                </div>
                                <button className="btn btn-primary w-100">Change Password</button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default EditUser;
