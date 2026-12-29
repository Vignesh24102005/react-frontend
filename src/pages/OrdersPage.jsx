import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";

export default function OrdersPage() {
  const { user, navigate, setCart, showToast, money } = useApp();
  const [orders, setOrders] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    setBusy(true);
    const qs = statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : "";
    apiRequest(`/api/orders/${qs}`)
      .then((res) => {
        if (!active) return;
        setOrders(res.orders || []);
        setStatuses(res.statuses || []);
      })
      .catch((err) => showToast(err.message, "danger"))
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [user, statusFilter]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="fe-panel p-5 mx-auto" style={{ maxWidth: 460 }}>
          <i className="bi bi-receipt display-4 text-danger" />
          <h4 className="fw-bold mt-3">Sign in to view your orders</h4>
          <button className="btn btn-fe-primary mt-2" onClick={() => navigate("/login")}>
            Login
          </button>
        </div>
      </div>
    );
  }

  const handleReorder = async (orderNumber) => {
    try {
      const res = await apiRequest(`/api/orders/${orderNumber}/reorder/`, { method: "POST" });
      setCart(res.cart);
      showToast(res.message);
      navigate("/menu");
    } catch (err) {
      showToast(err.message, "danger");
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">My Orders</h1>
          <p className="text-muted small mb-0">Track active deliveries and reorder your favorites in one click.</p>
        </div>
        <select
          className="form-select form-select-sm rounded-3"
          style={{ width: "auto" }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {busy ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" />
        </div>
      ) : orders.length === 0 ? (
        <div className="fe-panel text-center py-5">
          <i className="bi bi-bag-heart display-4 text-muted opacity-50" />
          <h5 className="fw-bold mt-3">No orders yet</h5>
          <p className="text-muted small">Once you place an order, you can track every step right here.</p>
          <button className="btn btn-fe-primary btn-sm" onClick={() => navigate("/menu")}>
            Order Now
          </button>
        </div>
      ) : (
        <div className="d-grid gap-3">
          {orders.map((order) => (
            <div key={order.id} className="fe-panel p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <h6 className="fw-bold mb-0">{order.order_number}</h6>
                    <span className={`status-badge ${order.status_badge_class}`}>{order.status}</span>
                  </div>
                  <small className="text-muted">{order.created_at} • {order.item_count} item(s)</small>
                </div>
                <div className="text-md-end">
                  <div className="fw-bold fs-5">{money(order.total_amount)}</div>
                  <small className="text-muted">{order.payment_status} ({order.payment_method.toUpperCase()})</small>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mb-3">
                {order.items.slice(0, 4).map((oi) => (
                  <span key={oi.id} className="badge bg-light text-dark border fw-normal px-2 py-1">
                    {oi.quantity}× {oi.item_name}
                  </span>
                ))}
                {order.items.length > 4 && (
                  <span className="badge bg-light text-muted border fw-normal">+{order.items.length - 4} more</span>
                )}
              </div>

              <div className="d-flex flex-wrap gap-2 pt-2 border-top">
                <button
                  className="btn btn-fe-primary btn-sm"
                  onClick={() => navigate(`/orders/${order.order_number}`)}
                >
                  <i className="bi bi-geo-alt me-1" />
                  Track Order
                </button>
                <button
                  className="btn btn-fe-outline btn-sm"
                  onClick={() => handleReorder(order.order_number)}
                >
                  <i className="bi bi-arrow-repeat me-1" />
                  Reorder
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
