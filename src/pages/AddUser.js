import React, { useState, useEffect } from 'react';
import api from '../helpers/api'
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const AddUser = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        role: '1',
    });
    const [message, setMessage] = useState({ text: '', type: '' });

    useEffect(() => {
        const currentUser = JSON.parse(localStorage.getItem("user_data"));
        if (!currentUser || currentUser.role !== 0) {
            navigate('/admin');
        }
    }, [navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setUser((prev) => ({ ...prev, [name]: value }));
    };

    const addUser = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post(`/auth/addUser`, user, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                },
            });

            if (response.status === 201) {
                setMessage({ text: response.data.message, type: 'success' });
                setUser({ first_name: '', last_name: '', email: '', password: '', role: '1' });
            } else {
                setMessage({ text: response.data.message, type: 'error' });
            }
        } catch (error) {
            console.error('Error adding user:', error);
            setMessage({ text: error?.response?.data?.message || 'Failed to add user.', type: 'error' });
        }
    };

    return (
        <motion.div
            className="container-fluid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="row">
           {/*     <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Add New User</h4>
                    </div>
                </div>*/}
            </div> 

            <Link to="/admin/users/1" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <div className="row justify-content-center">
                <div className="col-xl-6">
                    <motion.div
                        className="card"
                        initial={{ y: 30, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="card-body">
                            <h4 className="card-title mb-4">New User Details</h4>

                            <AnimatePresence>
                                {message.text && (
                                    <motion.div
                                        className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-danger'}`}
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        role="alert"
                                    >
                                        {message.text}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <form onSubmit={addUser}>
                                {['first_name', 'last_name', 'email', 'password'].map((field, index) => (
                                    <motion.div
                                        key={field}
                                        className="mb-3"
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.1 * index }}
                                    >
                                        <label htmlFor={field} className="form-label">
                                            {field.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                        </label>
                                        <input
                                            type={field === 'email' ? 'email' : field === 'password' ? 'password' : 'text'}
                                            id={field}
                                            name={field}
                                            value={user[field]}
                                            onChange={handleInputChange}
                                            className="form-control"
                                            placeholder={`Enter ${field.replace('_', ' ')}`}
                                            required
                                        />
                                    </motion.div>
                                ))}

                                <motion.div
                                    className="mb-3"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                >
                                    <label htmlFor="role" className="form-label">Role</label>
                                    <select
                                        id="role"
                                        name="role"
                                        value={user.role}
                                        onChange={handleInputChange}
                                        className="form-control"
                                    >
                                        <option value="1">Sub Admin</option>
                                    </select>
                                </motion.div>

                                <motion.button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    Add User
                                </motion.button>
                            </form>
                        </div>
                    </motion.div>
                </div>
            </div>
        </motion.div>
    );
};

export default AddUser;
