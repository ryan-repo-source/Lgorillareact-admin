import React, { useState, useEffect } from 'react';
import api from '../helpers/api';
import { useNavigate } from 'react-router-dom';
import { ClipLoader } from 'react-spinners';
import { motion } from 'framer-motion';

const Login = () => {
    const [log, setLog] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [shaky, setShaky] = useState(false);
    const navigate = useNavigate();

    const handleInputChange = (e) => {
        setLog((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setMessageType('');
        setShaky(false);

        try {
            const { data } = await api.post(`/user/auth/login`, log);
            setLoading(false);

            if (data.status === '200') {
                setMessage(data.message);
                setMessageType('green');

                // ✅ Store token and user data
                localStorage.setItem('user_data', JSON.stringify(data.data));
                localStorage.setItem('accessToken', data.accessToken); // ✅ fixed this line

                setTimeout(() => navigate('/admin/'), 1000);
            } else {
                setMessage(data.message || 'Login failed');
                setMessageType('red');
                setShaky(true);
            }
        } catch (error) {
            console.error('Login error:', error);
            setLoading(false);
            setMessage('Something went wrong. Please try again.');
            setMessageType('red');
            setShaky(true);
        }
    };

    // Auto-dismiss message after 3 seconds
    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(''), 3000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    return (
        <div className="account-pages my-5 pt-sm-5">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6 col-xl-5">
                        <motion.div
                            className="card overflow-hidden"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4 }}
                        >
                            <div className="bg-primary bg-soft">
                                <div className="row">
                                    <div className="col-7">
                                        <div className="text-primary p-4">
                                            <h5 className="text-primary">Welcome Back!</h5>
                                            <p>Sign in to continue to Admin</p>
                                        </div>
                                    </div>
                                    <div className="col-5 align-self-end">
                                        <img
                                            src="assets/images/profile-img.png"
                                            alt="Profile"
                                            className="img-fluid"
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="card-body pt-0">
                                <div className="p-2 mt-4">
                                    <form onSubmit={handleLogin}>
                                        {message && (
                                            <div className={`msg-box ${messageType}`}>
                                                {message}
                                                <span onClick={() => setMessage('')}>
                                                    <i className="bx bx-x"></i>
                                                </span>
                                            </div>
                                        )}
                                        <motion.div
                                            className={`mb-3 ${shaky ? 'shake' : ''}`}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.1 }}
                                        >
                                            <label htmlFor="email" className="form-label">Email</label>
                                            <input
                                                type="email"
                                                onChange={handleInputChange}
                                                name="email"
                                                className="form-control"
                                                id="email"
                                                placeholder="Enter email"
                                                required
                                            />
                                        </motion.div>
                                        <motion.div
                                            className={`mb-3 ${shaky ? 'shake' : ''}`}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.2 }}
                                        >
                                            <label className="form-label">Password</label>
                                            <input
                                                type="password"
                                                autoComplete="true"
                                                onChange={handleInputChange}
                                                name="password"
                                                className="form-control"
                                                placeholder="Enter password"
                                                required
                                            />
                                        </motion.div>
                                        <div className="form-check">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id="remember-check"
                                            />
                                            <label className="form-check-label" htmlFor="remember-check">
                                                Remember me
                                            </label>
                                        </div>
                                        <div className="mt-3 d-grid">
                                            <motion.button
                                                className="btn btn-primary waves-effect waves-light"
                                                type="submit"
                                                disabled={loading}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.98 }}
                                            >
                                                {loading ? (
                                                    <ClipLoader size={20} color="#fff" loading={loading} />
                                                ) : (
                                                    'Log In'
                                                )}
                                            </motion.button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </motion.div>
                        <div className="mt-5 text-center">
                            <p>©Admin Panel</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
