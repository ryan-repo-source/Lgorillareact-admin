import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import { Link, useNavigate } from 'react-router-dom';
import DataTableExtensions from 'react-data-table-component-extensions';
import 'react-data-table-component-extensions/dist/index.css';
import api from '../helpers/api'; 


const apiBase = (() => {
  const b = api.defaults.baseURL || process.env.REACT_APP_API_URI || '';
  try {
    return new URL(b, window.location.origin).href.replace(/\/+$/, '');
  } catch {
    return b.replace(/\/+$/, '');
  }
})(); 

const invoiceUrl = (id) => `${apiBase}/orders/${id}/invoice.pdf`;

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [filteredOrders, setFilteredOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders/all-orders');
        const data = res?.data?.orders || [];
        setOrders(data);
        setFilteredOrders(data);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  useEffect(() => {
    const term = search.toLowerCase();
    const filtered = orders.filter((order) =>
      order.billing_email?.toLowerCase().includes(term) ||
      order.billing_first_name?.toLowerCase().includes(term) ||
      order.billing_last_name?.toLowerCase().includes(term) ||
      order.square_payment_id?.toLowerCase().includes(term) ||
      String(order.id).includes(term)
    );
    setFilteredOrders(filtered);
  }, [search, orders]);

  const columns = [
    { name: 'Order ID', selector: (row) => row.id, sortable: true },
    { name: 'Customer Name', selector: (row) => `${row.billing_first_name} ${row.billing_last_name}`, sortable: true },
    { name: 'Email', selector: (row) => row.billing_email, sortable: true },
    { name: 'Phone', selector: (row) => row.billing_phone || 'N/A', sortable: true },
    { name: 'Total', selector: (row) => `£${Number(row.total ?? 0).toFixed(2)}`, sortable: true },
    {
      name: 'Payment Status',
      selector: (row) => row.stripe_payment_intent_id ? 'Success' : 'Pending',
      sortable: true,
      cell: (row) => (
        <span
          className={`badge ${row.stripe_payment_intent_id ? 'bg-success' : 'bg-warning text-dark'}`}
        >
          {row.stripe_payment_intent_id ? 'Success' : 'Pending'}
        </span>
      )
    },
    { name: 'Order Status', selector: (row) => row.status || 'N/A', sortable: true },
    {
        name: 'Date',
        selector: (row) => new Date(row.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
            month: 'short',
          day: 'numeric'
        }),
        sortable: true
      },
    {
      name: 'Actions',
      cell: (row) => (
        <div className="d-flex gap-2">


       <Link
                                                        to={`/admin/orders/${row.id}/view`}
                                                        className="btn btn-outline-secondary btn-sm edit"
                                                        title="View"
                                                    >
                                                        <i className="fas fa-eye" />
                                                    </Link>


          <a
            href={invoiceUrl(row.id)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-secondary"
            title="Invoice PDF"
          >
            Invoice
          </a>
        </div>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
  ];

  return (
    <div className="container">
      <h4>All Orders</h4>

      <input
        type="text"
        placeholder="Search by name, email, or order ID"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="form-control mb-3"
      />

      <DataTableExtensions columns={columns} data={filteredOrders} export print>
        <DataTable
          columns={columns}
          data={filteredOrders}
          pagination
          highlightOnHover
          striped
          responsive
          progressPending={loading}
          defaultSortField="created_at"
        />
      </DataTableExtensions>
    </div>
  );
};

export default Orders;
