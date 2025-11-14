import { BrowserRouter, Routes, Route } from 'react-router-dom'
import api from './helpers/api'
import React, { useEffect } from 'react'
import $ from 'jquery'
import Auth from './components/Auth';
import Footer from './components/Footer';
import Header from './components/Header';
import Scripts from './components/Scripts';
import Sidebar from './components/Sidebar';
import AddUser from './pages/AddUser';
import Dashboard from './pages/Dashboard';
import EditUser from './pages/EditUser';
import Favicon from './pages/Favicon';
import Login from './pages/Login';
import Logo from './pages/Logo';
import Users from './pages/Users';
import CMS from './pages/CMS';
import CMS_Edit from './pages/CMS_Edit';
import Site_Info from './pages/Site_Info';
import Banner from './pages/Banner';
import EditBanner from './pages/Banner_Edit';
import Inquiry from './pages/Inquiry';
import EditInq from './pages/EditInq';
import Add_Banner from './pages/Add_Banner';
import AddService from './pages/Add_Service';
import Service from './pages/Services';
import ServiceEdit from './pages/Edit_Service';
import Quotes from './pages/Quotes';
import EditQuote from './pages/EditQuotes';
import AddCategory from './pages/AddCategory';
import EditCategory from './pages/EditCategory';
import CategoryList from './pages/CategoryList';
import AddCountry from './pages/AddCountry';
import CountryList from './pages/CountryList';
import EditCountry from './pages/EditCountry';
import AddNews from './pages/AddNews';
import NewsList from './pages/NewsList';
import EditNews from './pages/EditNews';
import AddProduct from './pages/AddProduct';
import ProductList from './pages/ProductList';
import EditProduct from './pages/EditProduct';

import AddGallery from './pages/AddGallery';
import GalleryList from './pages/GalleryList';
import EditGallery from './pages/EditGallery';

import AddTestimonial from './pages/AddTestimonial';
import TestimonialList from './pages/TestimonialList';
import EditTestimonial from './pages/EditTestimonial';


import AddBlog from './pages/AddBlog';
import BlogList from './pages/BlogList';
import EditBlog from './pages/EditBlog';
import PackageList from './pages/PackageList';
import AddPackage from './pages/AddPackage';
import EditPackage from './pages/EditPackage';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';

import Members from './pages/Members';
import Affiliates from './pages/Affiliates';
import EditMember from './pages/EditMember';
import EditAffiliate from './pages/EditAffiliate';
import AffiliateCoupons from './pages/Coupons';
import CategorySuggest from './pages/CategorySuggest';
import ParentCategoryList from './pages/ParentCategoryList';
import AddParentCategory from './pages/AddParentCategory';
import EditParentCategory from './pages/EditParentCategory';


function App() {


    return (
        <>
            <BrowserRouter>
                {(() => {
                    if (localStorage.getItem('user_data') == null) {
                        return <Routes>
                            <Route path='/admin/login' element={<Login />} />
                            <Route path='*' element={<Auth />} />
                        </Routes>
                    }
                    else {
                        return <div id="layout-wrapper">
                            <Header />
                            <Sidebar />
                            <div className="main-content">
                                <div className="page-content">
                                    <Routes>
                                        <Route path='*' element={<Auth />} />
                                        <Route path='/admin/' element={<Dashboard />} />
                                        <Route path='/admin/banner' element={<Banner />} />
                                        <Route path='/admin/banner/:id/edit' element={<EditBanner />} />
                                        <Route path='/admin/contact-inq' element={<Inquiry />} />
                                        <Route path='/admin/view-inq/:id' element={<EditInq />} />
                                        <Route path='/admin/logo-management' element={<Logo />} />
                                        <Route path='/admin/favicon-management' element={<Favicon />} />
                                        <Route path='/admin/coupons' element={<AffiliateCoupons />} />
                                        <Route path='/admin/addUser' element={<AddUser />} />
                                        <Route path='/admin/user/:role' element={<Users />} />
                                        <Route path='/admin/members' element={<Members />} />
                                        <Route path='/admin/affiliates' element={<Affiliates />} />
                                        <Route path='/admin/edituser/:id' element={<EditUser />} />
                                        <Route path='/admin/edit-members/:id' element={<EditMember />} />
                                        <Route path='/admin/edit-affiliate/:id' element={<EditAffiliate />} />
                                        <Route path='/admin/cms/:slug' element={<CMS />} />
                                        <Route path='/admin/cms/:id/edit' element={<CMS_Edit />} />
                                        <Route path='/admin/site-info' element={<Site_Info />} />
                                        <Route path='/admin/add-banner' element={<Add_Banner />} />

                                        {/* Serevice */}
                                        <Route path='/admin/add-service' element={<AddService />} />
                                        <Route path='/admin/service' element={<Service />} />
                                        <Route path='/admin/service/:id/edit' element={<ServiceEdit />} />
                                        {/* Serevice */}

                                        {/* Category */}
                                        <Route path='/admin/add-category' element={<AddCategory />} />
                                        <Route path='/admin/categories/:type' element={<CategoryList />} />
                                        <Route path='/admin/category/:id/edit' element={<EditCategory />} />
                                        <Route path='/admin/category/suggest' element={<CategorySuggest />} />
                                        {/* Category */}

                                        {/* Parent Category */}
                                        <Route path='/admin/add-parent-category' element={<AddParentCategory />} />
                                        <Route path='/admin/parent-categories/' element={<ParentCategoryList />} />
                                        <Route path='/admin/parent-category/:id/edit' element={<EditParentCategory />} />
                                        {/* Parent Category */}

                                        {/* Country */}
                                        <Route path='/admin/add-country' element={<AddCountry />} />
                                        <Route path='/admin/countries' element={<CountryList />} />
                                        <Route path='/admin/countries/:id/edit' element={<EditCountry />} />
                                        {/* Country */}

                                        {/* News */}
                                        <Route path='/admin/add-news' element={<AddNews />} />
                                        <Route path='/admin/news' element={<NewsList />} />
                                        <Route path='/admin/news/:id/edit' element={<EditNews />} />
                                        {/* News */}

                                        {/* Blogs */}
                                        <Route path='/admin/add-blogs' element={<AddBlog />} />
                                        <Route path='/admin/blogs' element={<BlogList />} />
                                        <Route path='/admin/blogs/:id/edit' element={<EditBlog />} />
                                        {/* Blogs */}

                                           {/* Blogs */}
                                        <Route path='/admin/add-products' element={<AddProduct />} />
                                        <Route path='/admin/products' element={<ProductList />} />
                                        <Route path='/admin/products/:id/edit' element={<EditProduct />} />
                                        {/* Blogs */}

                                               {/* Blogs */}
                                        <Route path='/admin/add-testimonial' element={<AddTestimonial />} />
                                        <Route path='/admin/testimonial' element={<TestimonialList />} />
                                        <Route path='/admin/testimonial/:id/edit' element={<EditTestimonial />} />
                                        {/* Blogs */}


                                               {/* Blogs */}
                                        <Route path='/admin/add-gallery' element={<AddGallery />} />
                                        <Route path='/admin/gallery' element={<GalleryList />} />
                                        <Route path='/admin/gallery/:id/edit' element={<EditGallery />} />
                                        {/* Blogs */}





                                        {/* Blogs */}
                                        <Route path='/admin/packages' element={<PackageList />} />
                                        <Route path='/admin/add-package' element={<AddPackage />} />
                                        <Route path='/admin/packages/:id/edit' element={<EditPackage />} />
                                        {/* Blogs */}

                                        <Route path='/admin/quotes' element={<Quotes />} />
                                        <Route path='/admin/view-quote/:id' element={<EditQuote />} />
                                        {/* Orders */}
                                        <Route path='/admin/orders' element={<Orders />} />
                                        <Route path="/admin/orders/:id/view" element={<OrderDetail />} />
                                               
                                    </Routes>
                                    <Footer />
                                </div>
                            </div>
                        </div>
                    }
                })()}
                <Scripts />
            </BrowserRouter>
        </>
    );
}

export default App;