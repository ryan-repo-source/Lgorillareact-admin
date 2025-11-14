import { useLocation, Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import api from '../helpers/api'

const Header = () => {
    const [logo, setLogo] = useState("");
    const [firstName, setFirstName] = useState("");
    const location = useLocation();

    useEffect(() => {
        const getLogo = async () => {
            try {
                const response = await api.get(`/logo/header_logo`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                setLogo(response.data.data.img_path);
            } catch (error) {
                console.error("Error fetching logo:", error);
            }
        };
        
        getLogo();
    }, []);

    useEffect(() => {
        const updateUserName = () => {
            const userData = JSON.parse(localStorage.getItem("user_data"));
            setFirstName(userData ? `${userData.first_name} ${userData.last_name}` : "");
        };
        
        updateUserName();
        window.addEventListener("userDataUpdated", updateUserName);
        return () => window.removeEventListener("userDataUpdated", updateUserName);
    }, []);

    if (location.pathname === '/') return null;

    return (
        <header id="page-topbar">
            <div className="navbar-header d-flex justify-content-between align-items-center">
                <div className="navbar-brand-box">
                    <Link to="/admin" className="logo logo-dark">
                        <span className="logo-lg">
                            {logo && <img src={`${process.env.REACT_APP_UPLOAD_URI}/${logo}`} alt="Logo" height={50} />}
                        </span>
                    </Link>
                </div>
                <div className="d-flex align-items-center">
                    <button type="button" className="header-item btn">
                        <img className="rounded-circle header-profile-user" src="assets/images/users/user.png" alt="Header Avatar" />
                        <span className="d-none d-xl-inline-block ms-1">
                     Administrator Account
                        </span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;