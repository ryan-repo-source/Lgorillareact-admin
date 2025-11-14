import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';

const GalleryList = () => {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchImages = async () => {
        try {
            const response = await api.get('/gallery/get-images', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data.data || [];
            setImages(data);
        } catch (error) {
            console.error('Error fetching images:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteImage = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this image?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/gallery/delete-image/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setImages((prev) => prev.filter((image) => image.id !== id));
        } catch (error) {
            console.error('Error deleting image:', error.message);
        }
    };

    useEffect(() => {
        fetchImages();
    }, []);

    const columns = [
        {
            name: '#',
            selector: (row, index) => index + 1,
            sortable: false,
            width: '60px',
        },
        {
            name: 'Image',
            cell: row => (
                <img
                    src={`${process.env.REACT_APP_UPLOAD_URI}/${row.image_path}`}
                    alt={row.name}
                    className="img-thumbnail"
                    style={{ maxWidth: '100px', borderRadius: '8px' }}
                />
            ),
            sortable: false,
        },
        {
            name: 'Name',
            selector: row => row.name,
            sortable: true,
        },
        {
            name: 'Status',
            cell: row => (
                <span className={`badge ${row.is_active ? 'bg-success' : 'bg-danger'}`}>
                    {row.is_active ? 'Active' : 'Inactive'}
                </span>
            ),
            sortable: true,
        },
        {
            name: 'Actions',
            cell: row => (
                <div>
                    <Link
                        to={`/admin/gallery/${row.id}/edit`}
                        className="btn btn-outline-info btn-sm me-2"
                        title="Edit"
                    >
                        <FiEdit2 />
                    </Link>
                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteImage(row.id)}
                        title="Delete"
                    >
                        <FiTrash2 />
                    </button>
                </div>
            ),
            sortable: false,
        },
    ];

    return (
        <div className="container-fluid">
            <div className="row mb-3">
                <div className="col-12 d-flex justify-content-between align-items-center">
                    <h4 className="mb-0 font-size-18">Gallery Management</h4>
                    <Link to="/admin/add-gallery" className="btn btn-primary shadow-sm">
                        Add New
                    </Link>
                </div>
            </div>

            <DataTableExtensions
                columns={columns}
                data={images}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={images}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    progressPending={loading}
                    defaultSortField="name"
                />
            </DataTableExtensions>
        </div>
    );
};

export default GalleryList;