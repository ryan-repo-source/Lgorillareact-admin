import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../helpers/api';

const money = (v) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n.toFixed(2) : '0.00';
};
const safeText = (v, fallback = '—') => (v && String(v).trim().length ? v : fallback);

const OrderDetail = () => {
  const { id } = useParams(); // expects numeric/string ID
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState('');

  useEffect(() => {
    if (!id) {
      setErrMsg('Invalid order id.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const fetchOrderDetail = async () => {
      try {
        setErrMsg('');
        setLoading(true);
        const res = await api.get(`/orders/orders/${id}`, { signal: controller.signal });
        const orderData = res?.data?.data || res?.data || null;

        if (!orderData || !orderData.id) {
          setErrMsg('Order not found.');
          setOrder(null);
          setItems([]);
        } else {
          setOrder(orderData);
          setItems(Array.isArray(orderData.items) ? orderData.items : []);
        }
      } catch (error) {
        // Don’t navigate here — just show what went wrong
        const status = error?.response?.status;
        const msg =
          status === 404 ? 'Order not found.' :
            status === 401 ? 'You are not authorized to view this order.' :
              status === 500 ? 'Server error while loading order.' :
                error?.message || 'Failed to load order.';
        setErrMsg(msg);
        setOrder(null);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetail();
    return () => controller.abort();
  }, [id]);

  if (loading) return <p>Loading order details...</p>;
  if (errMsg) return (
    <div className="container mt-4">
      <Link to="/orders" className="btn btn-secondary mb-3">← Back to Orders</Link>
      <div className="alert alert-danger mb-0">{errMsg}</div>
    </div>
  );
  if (!order) return (
    <div className="container mt-4">
      <Link to="/orders" className="btn btn-secondary mb-3">← Back to Orders</Link>
      <p>Order not found.</p>
    </div>
  );

  const status = safeText(order.status ?? order.order_status ?? 'pending');
  const createdAt = order.created_at ? new Date(order.created_at) : null;

  const billingFullName = [
    safeText(order.billing_first_name, ''),
    safeText(order.billing_last_name, '')
  ].filter(Boolean).join(' ') || '—';

  const billingAddress = [
    safeText(order.billing_address1, ''),
    safeText(order.billing_address2, ''),
    safeText(order.billing_city, ''),
    safeText(order.billing_state, ''),
    safeText(order.billing_zip, ''),
    safeText(order.billing_country, '')
  ].filter(Boolean).join(', ');

  // Shipping information
  const shippingFullName = [
    safeText(order.shipping_first_name, ''),
    safeText(order.shipping_last_name, '')
  ].filter(Boolean).join(' ') || '—';

  const shippingAddress = [
    safeText(order.shipping_address1, ''),
    safeText(order.shipping_address2, ''),
    safeText(order.shipping_city, ''),
    safeText(order.shipping_state, ''),
    safeText(order.shipping_zip, ''),
    safeText(order.shipping_country, '')
  ].filter(Boolean).join(', ');

  const sameAsBilling = order.same_as_billing === 1 || order.same_as_billing === true;

  const subtotal = money(order.subtotal);
  const shippingCost = money(order.shipping_cost ?? 0);
  const grandTotal = money(order.total);

  const shippingMethod = safeText(order.shipping_method);
  const paymentMethod = safeText(order.payment_method);
  const squarePaymentId = safeText(order.square_payment_id, '');
  const stripePaymentIntentId = safeText(order.stripe_payment_intent_id, '');

  // Payment status based on stripe_payment_intent_id
  const paymentStatus = stripePaymentIntentId ? 'Success' : 'Pending';
  const paymentStatusBadge = stripePaymentIntentId ? 'badge bg-success' : 'badge bg-warning text-dark';

  const statusBadgeClass = (() => {
    const s = status.toLowerCase();
    if (['paid', 'approved,', 'completed', 'success'].includes(s)) return 'badge bg-success';
    if (['processing', 'in_progress', 'in-progress'].includes(s)) return 'badge bg-warning text-dark';
    if (['failed', 'canceled', 'cancelled', 'refunded'].includes(s)) return 'badge bg-danger';
    return 'badge bg-secondary';
  })();

  return (
    <div className="container-fluid px-4 py-4" style={{ maxWidth: '1400px' }}>
      {/* Header Section */}
      <div className="mb-4">
        <Link to="/orders" className="btn btn-outline-secondary mb-3">
          <i className="fas fa-arrow-left me-2"></i>Back to Orders
        </Link>

        <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 p-4 bg-white rounded shadow-sm">
          <div>
            <h2 className="mb-2">
              Order <strong className="text-primary">#{String(order.id).padStart(5, '0')}</strong>
            </h2>
            <div className="text-muted">
              <i className="far fa-calendar-alt me-2"></i>
              {createdAt ? createdAt.toLocaleString('en-US', {
                dateStyle: 'long',
                timeStyle: 'short'
              }) : '—'}
            </div>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div>
              <small className="text-muted d-block mb-1">Order Status</small>
              <span className={statusBadgeClass} style={{ fontSize: '0.95rem', padding: '0.5rem 1rem' }}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </span>
            </div>
            <div>
              <small className="text-muted d-block mb-1">Payment Status</small>
              <span className={paymentStatusBadge} style={{ fontSize: '0.95rem', padding: '0.5rem 1rem' }}>
                {paymentStatus}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Address & Payment Info Cards */}
      <div className="row g-4 mb-4">
        {/* Billing Information */}
        <div className="col-lg-4 col-md-6">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-header bg-primary text-white">
              <i className="fas fa-file-invoice me-2"></i>
              <strong>Billing Information</strong>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Name</small>
                <div className="fw-bold">{billingFullName}</div>
              </div>
              {order.billing_company && (
                <div className="mb-3">
                  <small className="text-muted text-uppercase fw-semibold d-block mb-1">Company</small>
                  <div>{order.billing_company}</div>
                </div>
              )}
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Email</small>
                <div>
                  <a href={`mailto:${order.billing_email}`} className="text-decoration-none">
                    <i className="far fa-envelope me-2"></i>{safeText(order.billing_email)}
                  </a>
                </div>
              </div>
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Phone</small>
                <div>
                  <i className="fas fa-phone me-2"></i>{safeText(order.billing_phone)}
                </div>
              </div>
              <div>
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Address</small>
                <div className="text-break">{billingAddress || '—'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="col-lg-4 col-md-6">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-header bg-success text-white">
              <i className="fas fa-shipping-fast me-2"></i>
              <strong>Shipping Information</strong>
            </div>
            <div className="card-body">
              {sameAsBilling ? (
                <div className="alert alert-info mb-3" style={{ fontSize: '0.9rem' }}>
                  <i className="fas fa-info-circle me-2"></i>
                  Same as billing information
                </div>
              ) : null}
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Name</small>
                <div className="fw-bold">{sameAsBilling ? billingFullName : shippingFullName}</div>
              </div>
              {(sameAsBilling ? order.billing_company : order.shipping_company) && (
                <div className="mb-3">
                  <small className="text-muted text-uppercase fw-semibold d-block mb-1">Company</small>
                  <div>{sameAsBilling ? order.billing_company : order.shipping_company}</div>
                </div>
              )}
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Phone</small>
                <div>
                  <i className="fas fa-phone me-2"></i>
                  {safeText(sameAsBilling ? order.billing_phone : order.shipping_phone)}
                </div>
              </div>
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Shipping Method</small>
                <div>
                  <span className="badge bg-secondary">{shippingMethod}</span>
                </div>
              </div>
              <div>
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Address</small>
                <div className="text-break">{sameAsBilling ? billingAddress : shippingAddress || '—'}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment & Order Summary */}
        <div className="col-lg-4 col-md-12">
          <div className="card h-100 shadow-sm border-0">
            <div className="card-header bg-dark text-white">
              <i className="fas fa-credit-card me-2"></i>
              <strong>Payment & Order Summary</strong>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <small className="text-muted text-uppercase fw-semibold d-block mb-1">Payment Method</small>
                <div className="fw-bold">{paymentMethod}</div>
              </div>
              {stripePaymentIntentId && (
                <div className="mb-3">
                  <small className="text-muted text-uppercase fw-semibold d-block mb-1">Stripe Payment ID</small>
                  <div>
                    <code style={{ fontSize: '0.85rem', padding: '4px 8px', background: '#f8f9fa', borderRadius: '4px' }}>
                      {stripePaymentIntentId}
                    </code>
                  </div>
                </div>
              )}
              {squarePaymentId && (
                <div className="mb-3">
                  <small className="text-muted text-uppercase fw-semibold d-block mb-1">Square Payment ID</small>
                  <div>
                    <code style={{ fontSize: '0.85rem', padding: '4px 8px', background: '#f8f9fa', borderRadius: '4px' }}>
                      {squarePaymentId}
                    </code>
                  </div>
                </div>
              )}

              <hr className="my-3" />

              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Subtotal</span>
                <strong>£{subtotal}</strong>
              </div>
              <div className="d-flex justify-content-between mb-3">
                <span className="text-muted">Shipping Cost</span>
                <strong>£{shippingCost}</strong>
              </div>

              <div className="d-flex justify-content-between align-items-center p-3 bg-light rounded">
                <span className="fs-5 fw-semibold">Total</span>
                <strong className="fs-4 text-primary">£{grandTotal}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items Section */}
      <div className="card shadow-sm border-0">
        <div className="card-header bg-white border-bottom">
          <h4 className="mb-0">
            <i className="fas fa-box-open me-2 text-primary"></i>
            Order Items
            <span className="badge bg-secondary ms-2">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
          </h4>
        </div>
        <div className="card-body p-0">
          {items.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="fas fa-inbox fa-3x mb-3 d-block"></i>
              <p className="mb-0">No items in this order.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light">
                  <tr>
                    <th style={{ width: 100 }} className="text-center">Image</th>
                    <th>Product Details</th>
                    <th style={{ width: 140 }} className="text-end">Unit Price</th>
                    <th style={{ width: 120 }} className="text-center">Quantity</th>
                    <th style={{ width: 160 }} className="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const name = item.product_name ?? item.name ?? item.title ?? `Item #${idx + 1}`;
                    const img = item.image ?? item.image_url ?? item.thumbnail ?? '';
                    const custom_img = item.custom_image_path ?? '';
                    const composite_img = item.composite_image_path ?? '';
                    const price = Number(item.unit_price ?? item.price ?? 0) || 0;
                    const qty = Number(item.quantity ?? item.qty ?? 1) || 0;
                    const rowSubtotal = (price * qty).toFixed(2);
                    const variations = Array.isArray(item.variations) ? item.variations : [];

                    return (
                      <tr key={idx}>
                        <td className="text-center">
                          {img ? (
                            <img
                              src={/^https?:\/\//.test(img) ? img : `${process.env.REACT_APP_UPLOAD_URI}/${img}`}
                              alt={name}
                              width="70"
                              height="70"
                              style={{ objectFit: 'cover', borderRadius: 8, border: '2px solid #f0f0f0' }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 70,
                                height: 70,
                                backgroundColor: '#f8f9fa',
                                borderRadius: 8,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                border: '2px solid #e9ecef'
                              }}
                            >
                              <i className="fas fa-image fa-2x text-muted"></i>
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="fw-bold mb-1" style={{ fontSize: '1.05rem' }}>{name}</div>

                          {/* Product Variations */}
                          {variations.length > 0 && (
                            <div className="mb-2">
                              {variations.map((v, vIdx) => (
                                <div key={vIdx} className="text-muted small">
                                  <span className="badge bg-light text-dark me-1">
                                    <strong>{v.variant_name}:</strong> {v.option_name}
                                    {v.additional_price > 0 && (
                                      <span className="text-success"> (+£{money(v.additional_price)})</span>
                                    )}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Custom Image Upload */}
                          {custom_img && (
                            <div className="mt-2">
                              <div className="d-inline-flex align-items-center gap-2 p-2 bg-light rounded border">
                                <i className="fas fa-file-image text-info"></i>
                                <span className="small fw-semibold text-muted">Custom Image:</span>
                                <a
                                  download={'true'}
                                  target='_blank'
                                  href={`${process.env.REACT_APP_UPLOAD_URI}/${custom_img}`}
                                  className="text-decoration-none"
                                  rel="noopener noreferrer"
                                >
                                  <img
                                    src={`${process.env.REACT_APP_UPLOAD_URI}/${custom_img}`}
                                    alt="Custom"
                                    width="40"
                                    height="40"
                                    style={{ objectFit: 'cover', borderRadius: 4 }}
                                  />
                                </a>
                              </div>
                              {composite_img && (
                                <div className="d-inline-flex align-items-center gap-2 p-2 rounded border" style={{ backgroundColor: '#fef9e7', borderColor: '#c89d3d !important' }}>
                                  <i className="fas fa-image text-warning"></i>
                                  <span className="small fw-semibold" style={{ color: '#c89d3d' }}>Composite Image:</span>
                                  <a
                                    download={'true'}
                                    target='_blank'
                                    href={`${process.env.REACT_APP_UPLOAD_URI}/${composite_img}`}
                                    className="text-decoration-none"
                                    rel="noopener noreferrer"
                                  >
                                    <img
                                      src={`${process.env.REACT_APP_UPLOAD_URI}/${composite_img}`}
                                      alt="Composite"
                                      width="40"
                                      height="40"
                                      style={{ objectFit: 'cover', borderRadius: 4, border: '2px solid #c89d3d' }}
                                    />
                                  </a>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Composite Image (Edited Preview) */}
                        </td>
                        <td className="text-end">
                          <strong className="text-primary">£{money(price)}</strong>
                        </td>
                        <td className="text-center">
                          <span className="badge bg-secondary" style={{ fontSize: '0.95rem', padding: '0.5rem 0.75rem' }}>
                            ×{qty}
                          </span>
                        </td>
                        <td className="text-end">
                          <strong style={{ fontSize: '1.1rem' }}>£{rowSubtotal}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Print/Export Actions */}
      {/* <div className="d-flex justify-content-end gap-2 mt-4">
        <button
          className="btn btn-outline-primary"
          onClick={() => window.print()}
        >
          <i className="fas fa-print me-2"></i>Print Order
        </button>
      </div> */}
    </div>
  );
};

export default OrderDetail;
