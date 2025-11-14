import $ from 'jquery'
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const Scripts = () => {
    const navigate = useNavigate();
    const location = useLocation();
    useEffect(() => {
        setInterval(function () {
            if ($('.msg-box').hasClass('green')) {
                setTimeout(function () {
                    $('.msg-box').removeClass('green')
                }, 2000)
            }
            if (localStorage.getItem('user_data') != null) {
                setTimeout(function () {
                    localStorage.removeItem('user_data');
                    navigate('/admin/login');
                }, 3600000);
            }
        }, 2000)
    },[location.pathname])
}

export default Scripts