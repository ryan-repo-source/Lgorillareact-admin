import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import api from '../helpers/api'

const Sidebar = () => {
    const [siteUrl, setSiteUrl] = useState("");
    const [cmsContent, setCmsContent] = useState([]);
    const [expandedMenus, setExpandedMenus] = useState({
        siteManagement: false,
        contentManagement: false,
        userManagement: false,
    });
    const navigate = useNavigate();
    const location = useLocation();
    const auth = JSON.parse(localStorage.getItem("user_data"));

    useEffect(() => {
        fetchSiteInfo();
        fetchCmsContent();

        const path = location.pathname;
        setExpandedMenus({
            siteManagement: ['/admin/logo-management', '/admin/favicon-management', '/admin/site-info'].some(p => path.startsWith(p)),
            contentManagement: path.startsWith('/admin/cms'),
            userManagement: ['/admin/users', '/admin/addUser'].some(p => path.startsWith(p)),
        });
    }, [location.pathname]);

    const fetchSiteInfo = async () => {
        try {
            const { data } = await api.get(`${process.env.REACT_APP_API_URI}/api/site-info`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const siteInfo = data.find(item => item.type === 'site_url');
            setSiteUrl(siteInfo?.value || "");
        } catch (error) {
            console.error("Error fetching site info:", error);
        }
    };

    const fetchCmsContent = async () => {
        try {
            const { data } = await api.get(`${process.env.REACT_APP_API_URI}/cms/get-cms`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setCmsContent(data.data || []);
        } catch (error) {
            console.error("Error fetching CMS content:", error);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('user_data');
        localStorage.removeItem('accessToken');
        navigate('/admin/login');
    };

    const groupedCms = cmsContent.reduce((acc, item) => {
        const existing = acc.find(group => group.page_name === item.page_name);
        if (existing) {
            existing.count += 1;
        } else {
            acc.push({ ...item, count: 1 });
        }
        return acc;
    }, []);

    const isActive = (path) => location.pathname === path;
    const isSubmenuActive = (paths) => paths.some(path => location.pathname.startsWith(path));
    const toggleMenu = (menu) => setExpandedMenus(prev => ({ ...prev, [menu]: !prev[menu] }));

    if (location.pathname === '/') return null;

    return (
        <aside className="atlas-style-sidebar">
            <nav className="sidebar-nav">
                {/* GENERAL */}
                <div className="sidebar-section-heading">General</div>
                <Link to="/admin/" className={`nav-link ${isActive('/admin/') ? 'active' : ''}`}>
                    <i className="bx bx-home"></i> Dashboard
                </Link>
                <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="nav-link">
                    <i className="bx bx-globe"></i> Visit Website
                </a>

                {/* CONTENT */}
                <div className="sidebar-section-heading">Content Management</div>
                 <Link to="/admin/banner" className={`nav-link ${isActive('/admin/banner') ? 'active' : ''}`}>
                    <i className="bx bx-image"></i> Banners Management
                </Link> 
                {/* <Link to="/admin/service" className={`nav-link ${isActive('/admin/service') ? 'active' : ''}`}>
                    <i className="bx bx-server"></i> Service Management
                </Link> */}
                {/* <Link to="/admin/parent-categories" className={`nav-link ${isActive('/admin/parent-categories') ? 'active' : ''}`}>
                    <i className='bx bx-grid-alt' ></i> Parent Category
                </Link>*/}
                <Link to="/admin/categories/normal" className={`nav-link ${isActive('/admin/categories/normal') ? 'active' : ''}`}>
                    <i className='bx bx-grid-alt' ></i> Category Management
                </Link>
              {/*   <Link to="/admin/category/suggest" className={`nav-link ${isActive('/admin/category/suggest') ? 'active' : ''}`}>
                    <i className='bx bx-grid-alt' ></i> Suggested Category
                </Link>*/}
                {/* <Link to="/admin/categories/adult" className={`nav-link ${isActive('/admin/categories/adult') ? 'active' : ''}`}>
                    <i className="bx bx-layer"></i> Adult Category
                </Link> */}
                <div className="nav-group">
                    <button className={`nav-link ${isSubmenuActive(['/admin/cms']) ? 'active-group' : ''}`} onClick={() => toggleMenu('contentManagement')}>
                        <i className="bx bx-file"></i> CMS Management <span>{groupedCms.length}</span> {expandedMenus.contentManagement ? <i className="bx bx-chevron-down"></i> : <i className="bx bx-chevron-right"></i>}
                    </button>
                    <div className={`submenu ${expandedMenus.contentManagement ? 'open' : ''}`}>
                        {groupedCms.map((item, index) => (
                            <Link key={index} to={`/admin/cms/${item.page_slug}`} className={`submenu-link ${isActive(`/admin/cms/${item.page_slug}`) ? 'active' : ''}`}>
                                {item.page_name} <span className="count-badge">{item.count}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* ADVANCED CONTENT */}
                <div className="sidebar-section-heading">Advanced Content</div>
                {/* <Link to="/admin/news" className={`nav-link ${isActive('/admin/news') ? 'active' : ''}`}>
                    <i className="bx bx-news"></i> News Management
                </Link> */}

                     <Link to="/admin/testimonial" className={`nav-link ${isActive('/admin/testimonial') ? 'active' : ''}`}>
                    <i className="bx bx-book-open"></i> Testimonials Management
                </Link>


                     <Link to="/admin/gallery" className={`nav-link ${isActive('/admin/gallery') ? 'active' : ''}`}>
                    <i className="bx bx-book-open"></i> Gallery Management
                </Link>



                   <Link to="/admin/products" className={`nav-link ${isActive('/admin/products') ? 'active' : ''}`}>
                    <i className="bx bx-book-open"></i> Products Management
                </Link>

               {/* <Link to="/admin/blogs" className={`nav-link ${isActive('/admin/blogs') ? 'active' : ''}`}>
                    <i className="bx bx-book-open"></i> Blogs Management
                </Link> */}
               {/*  <Link to="/admin/countries" className={`nav-link ${isActive('/admin/countries') ? 'active' : ''}`}>
                    <i className="bx bx-flag"></i> Country Management
                </Link>
                <Link to="/admin/packages" className={`nav-link ${isActive('/admin/packages') ? 'active' : ''}`}>
                    <i className="bx bx-grid"></i> Package Management
                </Link>*/}
                <Link to="/admin/orders" className={`nav-link ${isActive('/admin/orders') ? 'active' : ''}`}>
                    <i className="bx bx-clipboard"></i> Order Management
                </Link>
                {/* <Link to="/admin/events" className={`nav-link ${isActive('/admin/events') ? 'active' : ''}`}>
                    <i className="bx bx-calendar"></i> Events Management
                </Link>
                <Link to="/admin/jobs" className={`nav-link ${isActive('/admin/jobs') ? 'active' : ''}`}>
                    <i className="bx bx-briefcase"></i> Job Management
                </Link>
                <Link to="/admin/reviews" className={`nav-link ${isActive('/admin/reviews') ? 'active' : ''}`}>
                    <i className="bx bx-star"></i> Review Management
                </Link> */}
               {/* <Link to="/admin/coupons" className={`nav-link ${isActive('/admin/coupons') ? 'active' : ''}`}>
                    <i className="bx bx-gift"></i> Coupon Management
                </Link>*/}

                {/* SITE SETTINGS */}
                <div className="sidebar-section-heading">Site Settings</div>
                <div className="nav-group">
                    <button className={`nav-link ${isSubmenuActive(['/admin/logo-management', '/admin/favicon-management', '/admin/site-info']) ? 'active-group' : ''}`} onClick={() => toggleMenu('siteManagement')}>
                        <i className="bx bx-cog"></i> Site Management {expandedMenus.siteManagement ? <i className="bx bx-chevron-down"></i> : <i className="bx bx-chevron-right"></i>}
                    </button>
                    <div className={`submenu ${expandedMenus.siteManagement ? 'open' : ''}`}>
                        <Link to="/admin/logo-management" className={`submenu-link ${isActive('/admin/logo-management') ? 'active' : ''}`}>Logo Management</Link>
                        <Link to="/admin/favicon-management" className={`submenu-link ${isActive('/admin/favicon-management') ? 'active' : ''}`}>Favicon Management</Link>
                        <Link to="/admin/site-info" className={`submenu-link ${isActive('/admin/site-info') ? 'active' : ''}`}>Site Info</Link>
                    </div>
                </div>

                {/* INQUIRIES */}
                <div className="sidebar-section-heading">Inquiries</div>
                {/* <Link to="/admin/quotes" className={`nav-link ${isActive('/admin/quotes') ? 'active' : ''}`}>
                    <i className="bx bx-message-rounded"></i> Quotes Inquiries
                </Link> */}
                <Link to="/admin/contact-inq" className={`nav-link ${isActive('/admin/contact-inq') ? 'active' : ''}`}>
                    <i className="bx bx-phone"></i> Contact Inquiries
                </Link>

                {/* USER MANAGEMENT */}
           
                    <>
                        <div className="sidebar-section-heading">User Management</div>
                        <div className="nav-group">
                            <button className={`nav-link ${isSubmenuActive(['/admin/users', '/admin/addUser']) ? 'active-group' : ''}`} onClick={() => toggleMenu('userManagement')}>
                                <i className="bx bx-user"></i> Manage Users {expandedMenus.userManagement ? <i className="bx bx-chevron-down"></i> : <i className="bx bx-chevron-right"></i>}
                            </button>
                      <div className={`submenu ${expandedMenus.userManagement ? 'open' : ''}`}>
                          <Link to="/admin/user/1" className={`submenu-link ${isActive('/admin/user/1') ? 'active' : ''}`}>Users</Link>
                              {/*  <Link to="/admin/members" className={`submenu-link ${isActive('/admin/members') ? 'active' : ''}`}>Members</Link>*/}
                                {/* <Link to="/admin/affiliates" className={`submenu-link ${isActive('/admin/affiliates') ? 'active' : ''}`}>Affiliates</Link>*/}
                                {/* <Link to="/admin/addUser" className={`submenu-link ${isActive('/admin/addUser') ? 'active' : ''}`}>Add Sub Admin</Link>*/}
                            </div>
                        </div>
                    </>
               
                {/* PROFILE & LOGOUT */}
                {/* <div className="sidebar-section-heading">Account</div>
                {/* <Link to={`/admin/edituser/${auth?._id}`} className={`nav-link ${isActive(`/admin/edituser/${auth?._id}`) ? 'active' : ''}`}>
                    <i className="bx bx-user"></i> Edit Profile
                </Link> */}
                <button onClick={handleLogout} className="nav-link logout">
                    <i className="bx bx-power-off"></i> Logout
                </button>
            </nav>
        </aside>
    );
};

export default Sidebar;
