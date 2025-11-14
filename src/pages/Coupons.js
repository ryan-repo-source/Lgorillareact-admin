import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';

const formatDateTime = (date) =>
    new Date(date).toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });

const AffiliateCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchCoupons = async () => {
        try {
            const res = await axios.get(
                'https://beta.streetwisedirectory.com:5689/affiliate/api/coupon/admin',
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                }
            );
            setCoupons(res.data || []);
        } catch (err) {
            console.error('Error fetching coupons:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleCopy = (code) => {
        navigator.clipboard.writeText(code);
    };

    const columns = [
        {
            name: 'Code',
            selector: (row) => row.code,
            sortable: true,
            cell: (row) => (
                <div style={{ cursor: 'pointer' }} onClick={() => handleCopy(row.code)}>
                    <strong>{row.code}</strong>
                </div>
            ),
        },
        {
            name: 'Discount',
            selector: (row) => `${row.discount}%`,
            sortable: true,
        },
        {
            name: 'Usage Count',
            selector: (row) => row.usageCount,
            sortable: true,
        },
        {
            name: 'Affiliate',
            selector: (row) => row.affiliateId?.fullName || 'N/A',
            sortable: true,
            cell: (row) => (
                <div>
                    <div><strong>{row.affiliateId?.fullName || 'N/A'}</strong></div>
                    <small>{row.affiliateId?.referralCode}</small>
                </div>
            ),
        },
        {
            name: 'Status',
            selector: (row) => (row.active ? 'Active' : 'Inactive'),
            cell: (row) => (
                <span className={`badge ${row.active ? 'bg-success' : 'bg-secondary'}`}>
                    {row.active ? 'Active' : 'Inactive'}
                </span>
            ),
            sortable: true,
        },
        {
            name: 'Created At',
            selector: (row) => formatDateTime(row.createdAt),
            sortable: true,
        },
    ];

    return (
        <>
            <h4 className="mb-4">All Coupons</h4>
            <DataTableExtensions
                columns={columns}
                data={coupons}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={coupons}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    progressPending={loading}
                    defaultSortField="paymentDate"
                />
            </DataTableExtensions>
        </>
    );
};

export default AffiliateCoupons;
