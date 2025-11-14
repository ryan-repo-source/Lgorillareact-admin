import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';

const CategoryList = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCategories = async () => {
        try {
            const response = await api.get(`/category/get-categories`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data.data || [];
            setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteCategory = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this category?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/category/delete-category/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            // Update the state to remove the deleted category
            setCategories((prev) => prev.filter((category) => category.id !== id));
        } catch (error) {
            console.error('Error deleting category:', error.message);
        }
    };

    useEffect(() => {
        fetchCategories();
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
            name: 'Actions',
            cell: row => (
                <div>
                    <Link
                        to={`/admin/category/${row.id}/edit`}
                        className="btn btn-outline-info btn-sm me-2"
                        title="Edit"
                    >
                        <FiEdit2 />
                    </Link>
                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteCategory(row.id)}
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
                    <h4 className="mb-0 font-size-18">Category Management</h4>
                    <Link to="/admin/add-category" className="btn btn-primary shadow-sm">
                        Add New
                    </Link>
                </div>
            </div>

            <DataTableExtensions
                columns={columns}
                data={categories}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={categories}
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

export default CategoryList;