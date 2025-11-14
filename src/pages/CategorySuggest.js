import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import api from '../helpers/api';
import { Link } from 'react-router-dom';

const CategorySuggest = () => {
    const [members, setMembers] = useState([]);
    const [filteredMembers, setFilteredMembers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMembers = async () => {
            try {
                const res = await api.get('/stats/analytics/catsuggest', {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
                    },
                });
                const data = res.data.members || [];
                setMembers(data);
                setFilteredMembers(data);
            } catch (err) {
                console.error('Failed to fetch members', err);
            } finally {
                setLoading(false);
            }
        };
        fetchMembers();
    }, []);

    useEffect(() => {
        const term = search.toLowerCase();
        const filtered = members.filter(member =>
            member._id.toLowerCase().includes(term) ||
            member.name?.toLowerCase().includes(term) ||
            member.email?.toLowerCase().includes(term)
        );
        setFilteredMembers(filtered);
    }, [search, members]);

    const columns = [
        {
            name: 'Member ID',
            selector: row => row._id,
            sortable: true,
        },
        {
            name: 'Member',
            selector: row => (
                <Link to={`/product-detail/${row._id}`} className='mberaff'>
                    <img
                        src={`${process.env.REACT_APP_SITE_URI}uploads/members/${row.profile}`}
                        alt="img"
                        className="user-avatar"
                    />
                    <span>{row.name}</span>
                </Link>
            ),
            sortable: true,
        },

        {
            name: 'Category',
            selector: row => row.category,
            sortable: true,
        },
        {
            name: 'Email',
            selector: row => row.email,
            sortable: true,
        },
        {
            name: 'Phone',
            selector: row => row.phone,
        },
        {
            name: 'Country',
            selector: row => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {row.country?.flag_image && (
                        <img
                            src={`${process.env.REACT_APP_SITE_URI}uploads/flags/${row.country.flag_image}`}
                            alt="flag"
                            style={{ width: '20px', height: '15px', objectFit: 'cover' }}
                        />
                    )}
                    <span>{row.country?.name || 'N/A'}</span>
                </div>
            ),
            sortable: true,
        },
        {
            name: 'Created At',
            selector: row => new Date(row.createdAt).toLocaleString(),
            sortable: true,
        },
    ];

    return (
        <>
            <h4>Category Suggest</h4>
            <DataTableExtensions
                columns={columns}
                data={filteredMembers}
                export={true}
                print={true}
                filterPlaceholder="Search..."
            >
                <DataTable
                    columns={columns}
                    data={filteredMembers}
                    pagination
                    highlightOnHover
                    striped
                    responsive
                    progressPending={loading}
                    defaultSortField="createdAt"
                />
            </DataTableExtensions>
        </>
    );
};

export default CategorySuggest;