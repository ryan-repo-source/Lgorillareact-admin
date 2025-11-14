import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../helpers/api';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import { FiTrash2, FiEdit2 } from 'react-icons/fi';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/product/get-products-admin', {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            const data = response.data.data || [];
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const deleteProduct = async (id) => {
        const confirmDelete = window.confirm('Are you sure you want to delete this product?');
        if (!confirmDelete) return;

        try {
            await api.delete(`/product/delete-product/${id}`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
            });
            setProducts((prev) => prev.filter((product) => product.id !== id));
        } catch (error) {
            console.error('Error deleting product:', error.message);
        }
    };

    useEffect(() => {
        fetchProducts();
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
                    alt="Product"
                    className="img-thumbnail"
                    style={{ maxWidth: '50px', borderRadius: '8px' }}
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
            name: 'Price',
            selector: row => `£${row.selling_price}`,
            sortable: true,
        },
        {
            name: 'Stock',
            selector: row => row.stock,
            sortable: true,
        },
        {
            name: 'SKU',
            selector: row => row.sku,
            sortable: true,
        },
        {
            name: 'Image Required',
            cell: row => {
                const variantCount = row.ask_image;
                return variantCount > 0 ? (
                    <span className="badge bg-success">-Yes-</span>
                ) : (
                    <span className="badge bg-info">-No-</span>
                );
            },
            sortable: true,
        },
        {
            name: 'Variants',
            cell: row => {
                const variantCount = row.variants?.length || 0;
                return variantCount > 0 ? (
                    <span className="badge bg-info">{variantCount} variant{variantCount !== 1 ? 's' : ''}</span>
                ) : (
                    <span className="text-muted">-</span>
                );
            },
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
                        to={`/admin/products/${row.id}/edit`}
                        className="btn btn-outline-info btn-sm me-2"
                        title="Edit"
                    >
                        <FiEdit2 />
                    </Link>
                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => deleteProduct(row.id)}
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
                    <h4 className="mb-0 font-size-18">Product Management</h4>
                    <Link to="/admin/add-products" className="btn btn-primary shadow-sm">
                        Add New
                    </Link>
                </div>
            </div>

            <DataTableExtensions
                columns={columns}
                data={products}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={products}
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

export default ProductList;