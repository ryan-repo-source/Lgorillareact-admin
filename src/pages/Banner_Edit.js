import React, { useEffect, useState } from 'react';
import api from '../helpers/api'
import { useParams, useNavigate, Link } from 'react-router-dom';

const BannerEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [banner, setBanner] = useState(null);
    const [imgPreview, setImgPreview] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Handle input field changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBanner((prev) => ({ ...prev, [name]: value }));
    };

    // Handle file input changes
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setBanner((prev) => ({ ...prev, image_path: file }));
            setImgPreview(URL.createObjectURL(file));
        }
    };

    // Fetch the existing banner data
    // const fetchBannerDetails = async () => {
    //     try {
    //         const response = await api.get(
    //             `/banner/get-banner/${id}`,
    //             { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
    //         );
    //         setBanner(response.data.data);
    //         setImgPreview(`${process.env.REACT_APP_SITE_URI}uploads/banners/${response.data.data.image_path}`);
    //     } catch (error) {
    //         setErrorMessage("Failed to fetch banner details. Please try again.");
    //     }
    // };


    const fetchBannerDetails = async () => {
    try {
        const response = await api.get(
            `/banner/get-banner/${id}`,
            { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
        );
        console.log("API response:", response.data);
        setBanner(response.data.data); // adjust if your API returns a different structure
        setImgPreview(`${process.env.REACT_APP_UPLOAD_URI}/${response.data.data.image_path}`);
    } catch (error) {
        console.error("Fetch error:", error);
        setErrorMessage("Failed to fetch banner details. Please try again.");
    }
};


    // Update the banner
    const handleUpdateBanner = async (e) => {
        e.preventDefault();
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const formData = new FormData();
            Object.keys(banner).forEach((key) => {
                formData.append(key, banner[key]);
            });

            const response = await api.put(
                `/banner/update-banner/${id}`,
                formData,
                { headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` } }
            );

            if (response.status === 200) {
                setSuccessMessage("Banner updated successfully!");
                setTimeout(function () {
                    navigate('/admin/banner');
                }, 2000)
            } else {
                setErrorMessage(response.data.message || "Failed to update banner.");
            }
        } catch (error) {
            setErrorMessage("An error occurred while updating the banner. Please try again.");
        }
    };

    // Fetch banner details on component mount
    useEffect(() => {
           console.log("Component mounted. Banner ID:", id);
        fetchBannerDetails();
    }, [id]);

    if (!banner) {
        return <div className="Loading">Loading...</div>;
    }

    return (
        <div className="container-fluid">
            <div className="row">
                <div className="col-12">
                    <div className="page-title-box d-sm-flex align-items-center justify-content-between">
                        <h4 className="mb-sm-0 font-size-18">Edit Banner</h4>
                    </div>
                </div>
            </div>

            <Link to="/admin/blogs" className="back-btn">
                <img src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABcAAAAXCAYAAADgKtSgAAAAAXNSR0IArs4c6QAAAdxJREFUSEvF1T3ITmEYB/Df6yOR8pUSkSyIQVJMBiXJy+BrYVGIySIDEgMDmwUpZZCBwfKSLBYfRRQhFJIJRZKUxH3V/ejueM55zjO8vWc559znuv/X//5f/+s6A4bxGhhGbCMKPgbrsRVLMBcf8RRDuIyvdadvYr4Bp3ALd1OC53iJWViIZdiOczjZLUEd+BFsw2C6v26oy5TM/mc6zSb8LmO7ge/CQSzFlxYFH50leoc9TeDT8RYr8agFcCdkGl6kPSHl/c5ilflRzKgyaJlkL1ZjYx34Y0TQv+w5MIo3Lm2+05BoEt5jakf7knk8/0iVn4A/Bchy3Myu2dLjFEFqd2L/JOJK8Kj8M8ysAHxGaPop27H8fDwn7axdwpXUE9eq4GOzOyZWwHcmb5/H7UTmWOXbQ3wv1gI0fH+jCh7vH7Ai30ucsGc46UQPWd5gbW62/2bLxdyNkb3fazGuY06dW9bgTOq6+fjVJ3poHePhcB14rIe2oeX+PsDDRUFqHr41gUcTPUA44WyLBKtwNe1Zh3tlfN3gmp3tFKP1QB6z1Tzjk3SHsAObq8Dd3FIChDVj4z6Mwqs8P6JgCzA5Fe9C6sjTpRRtmFdZLspW7KyHrj0H24j+5lrUsz7kLz0JUxhwaedDAAAAAElFTkSuQmCC' />  Back
            </Link>

            <form onSubmit={handleUpdateBanner}>
                <div className="row justify-content-center">
                    <div className="col-lg-8">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Banner Content</h4>

                                {/* Display Error and Success Messages */}
                                {errorMessage && <div className="msg-box red">{errorMessage}</div>}
                                {successMessage && <div className="msg-box green">{successMessage}</div>}

                                {/* Title */}
                                <div className="mb-3">
                                    <label htmlFor="title" className="form-label">
                                        Title
                                    </label>
                                    <input
                                        type="text"
                                        name="title"
                                        value={banner.title || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="title"
                                        placeholder="Enter banner title"
                                    />
                                </div>

                                {/* Sub Title */}
                                <div className="mb-3">
                                    <label htmlFor="sub_title" className="form-label">
                                        Sub Title
                                    </label>
                                    <input
                                        type="text"
                                        name="sub_title"
                                        value={banner.sub_title || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="sub_title"
                                        placeholder="Enter banner sub-title"
                                    />
                                </div>

                                {/* Description */}
                                <div className="mb-3">
                                    <label htmlFor="description" className="form-label">
                                        Description
                                    </label>
                                    <textarea
                                        name="description"
                                        value={banner.description || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="description"
                                        rows="4"
                                        placeholder="Enter banner description"
                                    ></textarea>
                                </div>

                                {/* Button Name */}
                                <div className="mb-3">
                                    <label htmlFor="button_name" className="form-label">
                                        Button Name
                                    </label>
                                    <input
                                        type="text"
                                        name="button_name"
                                        value={banner.button_name || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="button_name"
                                        placeholder="Enter button name"
                                    />
                                </div>

                                {/* Button Link */}
                                <div className="mb-3">
                                    <label htmlFor="button_link" className="form-label">
                                        Redirect URL
                                    </label>
                                    <input
                                        type="text"
                                        name="button_link"
                                        value={banner.button_link || ""}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        id="button_link"
                                        placeholder="Enter redirect URL"
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary w-md">
                                    Update Banner
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-4">
                        <div className="card">
                            <div className="card-body">
                                <h4 className="card-title mb-4">Banner Image</h4>
                                {imgPreview && (
                                    <img
                                        src={imgPreview}
                                        alt="Preview"
                                        className="img-fluid mb-3"
                                        style={{ maxHeight: "300px" }}
                                    />
                                )}
                                <input
                                    type="file"
                                    name="image_path"
                                    onChange={handleFileChange}
                                    className="form-control"
                                    accept="image/*"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default BannerEdit;
