import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';

const TestimonialList = () => {
    const [testimonials, setTestimonials] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchTestimonials = async () => {
        try {
            const response = await api.get('/testimonial/get-testimonials', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data.data || [];
            setTestimonials(data);
        } catch (error) {
            console.error('Error fetching testimonials:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteTestimonial = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this testimonial?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/testimonial/delete-testimonial/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setTestimonials((prev) => prev.filter((testimonial) => testimonial.id !== id));
        } catch (error) {
            console.error('Error deleting testimonial:', error.message);
        }
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const columns = [
        {
            name: '#',
            selector: (row, index) => index + 1,
            sortable: false,
            width: '60px',
        },
        {
            name: 'Name',
            selector: row => row.name,
            sortable: true,
        },
        {
            name: 'Designation',
            selector: row => row.designation || 'N/A',
            sortable: true,
        },
        {
            name: 'Rating',
            selector: row => row.rating,
            sortable: true,
        },
        {
            name: 'Review',
            selector: row => row.review.substring(0, 50) + '...',
            sortable: false,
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
                        to={`/admin/testimonial/${row.id}/edit`}
                        className="btn btn-outline-info btn-sm me-2"
                        title="Edit"
                    >
                        <FiEdit2 />
                    </Link>
                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteTestimonial(row.id)}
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
                    <h4 className="mb-0 font-size-18">Testimonial Management</h4>
                    <Link to="/admin/add-testimonial" className="btn btn-primary shadow-sm">
                        Add New
                    </Link>
                </div>
            </div>

            <DataTableExtensions
                columns={columns}
                data={testimonials}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={testimonials}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    progressPending={loading}
                    defaultSortField="created_at"
                    defaultSortAsc={false}
                />
            </DataTableExtensions>
        </div>
    );
};

export default TestimonialList;