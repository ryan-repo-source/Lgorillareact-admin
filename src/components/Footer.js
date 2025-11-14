import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../helpers/api'

const Footer = () => {
    const [cmsData, setCmsData] = useState([]);
    const location = useLocation();

    useEffect(() => {
        const fetchCMSData = async () => {
            try {
                const response = await api.get(`api/site-info`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                });
                setCmsData(response.data);
            } catch (error) {
                console.error("Error fetching CMS data:", error);
            }
        };
        
        fetchCMSData();
    }, []);

    if (location.pathname === '/') return null;

    const copyrightText = cmsData.find(item => item.type === 'copyright')?.value || '';

    return (
        <footer className="footer">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-sm-6">
                        {copyrightText}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;