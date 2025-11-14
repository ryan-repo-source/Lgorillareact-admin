import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../helpers/api';
import Chart from 'chart.js/auto';

const money = (n) => `£${Number(n || 0).toFixed(2)}`;
const parseDate = (v) => new Date(v);
const fmtDate = (d) => d.toISOString().split('T')[0];

const groupByRange = (rows, range, field = 'created_at') => {
  const out = {};
  for (const r of rows) {
    const d = parseDate(r[field]);
    if (isNaN(d)) continue;

    let key = '';
    switch (range) {
      case 'daily':
        key = fmtDate(d);
        break;
      case 'weekly': {
        const s = new Date(d);
        const day = s.getDay(); // 0 Sun
        s.setDate(s.getDate() - day);
        key = fmtDate(s); // week starts
        break;
      }
      case 'monthly':
        key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        break;
      case 'yearly':
        key = `${d.getFullYear()}`;
        break;
      case '5year':
        key = `${Math.floor(d.getFullYear() / 5) * 5}s`;
        break;
      default:
        key = fmtDate(d);
    }
    out[key] = out[key] || { count: 0, total: 0 };
    out[key].count += 1;
    out[key].total += Number(r.total || 0);
  }
  return out;
};

const StatCard = ({ label, value, icon }) => (
  <motion.div className="col-xl-4 col-md-6" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }}>
    <div className="card card-stats card-round">
      <div className="card-body">
        <div className="row align-items-center">
          <div className="col-icon">
            <div className="icon-big text-center icon-info bubble-shadow-small">
              <i className={icon} />
            </div>
          </div>
          <div className="col col-stats ml-3 ml-sm-0">
            <div className="numbers">
              <p className="mb-0"><b>{label}</b></p>
              <h4 className="card-title">{value}</h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const TimeFilter = ({ value, onChange }) => (
  <select className="form-select form-select-sm mb-3" value={value} onChange={(e) => onChange(e.target.value)}>
    <option value="daily">Daily</option>
    <option value="weekly">Weekly</option>
    <option value="monthly">Monthly</option>
    <option value="yearly">Yearly</option>
    <option value="5year">5 Years</option>
  </select>
);

const Dashboard = () => {
  const [orders, setOrders] = useState(null);
  const [filters, setFilters] = useState({ orders: 'daily', revenue: 'daily' });
  const ordersChartRef = useRef(null);
  const revenueChartRef = useRef(null);
  const ordersChart = useRef(null);
  const revenueChart = useRef(null);

  // Fetch all orders for admin
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/orders/all-orders'); // returns { success, orders: [...] }
        setOrders(res?.data?.orders || []);
      } catch (e) {
        console.error('Failed to load orders', e);
        setOrders([]);
      }
    })();
  }, []);

  // Derived stats
  const stats = useMemo(() => {
    const rows = Array.isArray(orders) ? orders : [];
    const totalRevenue = rows.reduce((s, r) => s + Number(r.total || 0), 0);
    const totalOrders = rows.length;
    const paidOrders = rows.filter(r => String(r.square_payment_id || '').trim().length > 0).length;
    const pendingOrders = totalOrders - paidOrders;
    const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;

    // Top customers by spend
    const byEmail = new Map();
    for (const r of rows) {
      const key = r.billing_email || 'unknown@example.com';
      const name = `${r.billing_first_name || ''} ${r.billing_last_name || ''}`.trim() || key;
      const prev = byEmail.get(key) || { name, email: key, orders: 0, spend: 0 };
      prev.orders += 1;
      prev.spend += Number(r.total || 0);
      byEmail.set(key, prev);
    }
    const topCustomers = [...byEmail.values()]
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 5);

    return { totalRevenue, totalOrders, paidOrders, pendingOrders, avgOrder, topCustomers };
  }, [orders]);

  // Charts
  useEffect(() => {
    if (!orders) return;

    // Cleanup old charts
    if (ordersChart.current) { ordersChart.current.destroy(); ordersChart.current = null; }
    if (revenueChart.current) { revenueChart.current.destroy(); revenueChart.current = null; }

    const groupedO = groupByRange(orders, filters.orders);
    const groupedR = groupByRange(orders, filters.revenue);

    const oLabels = Object.keys(groupedO);
    const oCounts = oLabels.map(k => groupedO[k].count);

    const rLabels = Object.keys(groupedR);
    const rTotals = rLabels.map(k => groupedR[k].total.toFixed(2));

    if (ordersChartRef.current) {
      ordersChart.current = new Chart(ordersChartRef.current, {
        type: 'line',
        data: {
          labels: oLabels,
          datasets: [{ label: 'Orders', data: oCounts, fill: true, backgroundColor: '#0073e63d', borderColor: '#0073e6', tension: 0.4, pointRadius: 2 }]
        },
        options: {
          responsive: true,
          scales: { y: { beginAtZero: true } },
          plugins: { legend: { display: true } }
        }
      });
    }

    if (revenueChartRef.current) {
      revenueChart.current = new Chart(revenueChartRef.current, {
        type: 'line',
        data: {
          labels: rLabels,
          datasets: [{ label: 'Revenue (£)', data: rTotals, fill: true, backgroundColor: '#28a74533', borderColor: '#28a745', tension: 0.4, pointRadius: 2 }]
        },
        options: {
          responsive: true,
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: (v) => `£${v}` }
            }
          },
          plugins: {
            tooltip: { callbacks: { label: (ctx) => `£${ctx.raw}` } },
            legend: { display: true }
          }
        }
      });
    }

    return () => {
      if (ordersChart.current) ordersChart.current.destroy();
      if (revenueChart.current) revenueChart.current.destroy();
    };
  }, [orders, filters]);

  if (!orders) {
    return <div className="container-fluid"><div className="text-center mt-5">Loading dashboard…</div></div>;
  }

  return (
    <div className="container-fluid">
      <div className="row mb-2">
        <div className="col-12">
          <div className="page-title-box d-sm-flex align-items-center justify-content-between">
            <h4 className="mb-sm-0 font-size-18">Dashboard</h4>
          </div>
        </div>
      </div>

      <div className="row mt-3">
        <StatCard label="Total Revenue" value={money(stats.totalRevenue)}   icon="fas fa-pound-sign" />
        <StatCard label="Total Orders" value={stats.totalOrders} icon="fas fa-shopping-cart" />
        <StatCard label="Paid Orders" value={stats.paidOrders} icon="fas fa-check-circle" />
        <StatCard label="Pending Orders" value={stats.pendingOrders} icon="fas fa-clock" />
        <StatCard label="Avg Order Value" value={money(stats.avgOrder)} icon="fas fa-balance-scale" />
      </div>

      <motion.div className="row justify-content-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
        <div className="col-xl-12">
          <div className="card overflow-hidden">
            <div className="bg-primary bg-soft">
              <div className="row">
                <div className="col-7">
                  <div className="text-primary p-3">
                    <h5 className="text-primary">Welcome Back!</h5>
                    <p className="font-size-22">
                      <b>{(() => {
                        const u = JSON.parse(localStorage.getItem('user_data') || 'null');
                        return u ? `${u.first_name || ''} ${u.last_name || ''}`.trim() : '';
                      })()}</b>
                    </p>
                  </div>
                </div>
                <div className="col-5 align-self-end">
                  <img src="/assets/images/profile-img.png" alt="Profile" className="img-fluid" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="row mt-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Orders</h5>
                <TimeFilter value={filters.orders} onChange={(v) => setFilters(prev => ({ ...prev, orders: v }))} />
              </div>
              <canvas ref={ordersChartRef} height="100" />
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">Revenue</h5>
                <TimeFilter value={filters.revenue} onChange={(v) => setFilters(prev => ({ ...prev, revenue: v }))} />
              </div>
              <canvas ref={revenueChartRef} height="100" />
            </div>
          </div>
        </div>

        <div className="col-md-6 mt-3">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Top Customers</h5>
              <div className="table-responsive">
                <table className="table table-bordered">
                  <thead>
                    <tr><th>#</th><th>Name</th><th>Email</th><th>Orders</th><th>Total Spend</th></tr>
                  </thead>
                  <tbody>
                    {stats.topCustomers.map((c, i) => (
                      <tr key={c.email}>
                        <td>{i + 1}</td>
                        <td>{c.name}</td>
                        <td>{c.email}</td>
                        <td>{c.orders}</td>
                        <td>{money(c.spend)}</td>
                      </tr>
                    ))}
                    {stats.topCustomers.length === 0 && (
                      <tr><td colSpan="5" className="text-center">No customers yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
