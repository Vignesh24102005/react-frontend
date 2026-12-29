import React from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";
import useOrderPolling from "../hooks/useOrderPolling";
import OrderStatusTracker from "../components/OrderStatusTracker";

export default function OrderTrackingPage({ orderNumber }) {
  const { user, navigate, setCart, showToast, money } = useApp();
  const { order, loading: busy, refresh: loadOrder } = useOrderPolling(orderNumber, Boolean(user), 10000);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="fe-panel p-5 mx-auto" style={{ maxWidth: 460 }}>
          <h4 className="fw-bold">Sign in to track this order</h4>
          <button className="btn btn-fe-primary mt-2" onClick={() => navigate("/login")}>Login</button>
        </div>
      </div>
    );
  }

  if (busy) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-danger" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container py-5 text-center">
        <h4 className="fw-bold">Order not found</h4>
        <button className="btn btn-fe-primary mt-2" onClick={() => navigate("/orders")}>
          Back to Orders
        </button>
      </div>
    );
  }

  const handleReorder = async () => {
    try {
      const res = await apiRequest(`/api/orders/${order.order_number}/reorder/`, { method: "POST" });
      setCart(res.cart);
      showToast(res.message);
      navigate("/menu");
    } catch (err) {
      showToast(err.message, "danger");
    }
  };

  return (
    <div className="container py-4">
      <button className="btn btn-link text-decoration-none p-0 mb-3" onClick={() => navigate("/orders")}>
        <i className="bi bi-arrow-left me-1" />
        Back to My Orders
      </button>

      <div className="fe-panel p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <h2 className="fw-bold mb-0">{order.order_number}</h2>
              <span className={`status-badge ${order.status_badge_class}`}>{order.status}</span>
            </div>
            <p className="text-muted small mb-0 mt-1">
              Placed on {order.created_at} • Est. delivery ~{order.estimated_minutes} mins • Auto-refreshing every 10s
            </p>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-fe-outline btn-sm" onClick={loadOrder}>
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </button>
            <button className="btn btn-fe-primary btn-sm" onClick={handleReorder}>
              <i className="bi bi-arrow-repeat me-1" />
              Reorder
            </button>
          </div>
        </div>

        <OrderStatusTracker currentStep={order.current_step} status={order.status} />
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="fe-panel p-4 mb-4">
            <h5 className="fw-bold mb-3">Ordered Items</h5>
            <div className="d-grid gap-3">
              {order.items.map((oi) => (
                <div key={oi.id} className="d-flex justify-content-between align-items-center pb-2 border-bottom">
                  <div className="d-flex align-items-center gap-3">
                    {oi.image && (
                      <img src={oi.image} alt={oi.item_name} className="rounded-3" style={{ width: 52, height: 52, objectFit: "cover" }} />
                    )}
                    <div>
                      <div className="fw-semibold small">{oi.item_name}</div>
                      <div className="text-muted" style={{ fontSize: "0.78rem" }}>
                        {oi.quantity} × {money(oi.unit_price)}
                      </div>
                    </div>
                  </div>
                  <span className="fw-bold">{money(oi.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 d-grid gap-1 small">
              <div className="d-flex justify-content-between">
                <span className="text-muted">Subtotal</span>
                <span>{money(order.subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Delivery</span>
                <span>{order.delivery_fee === 0 ? "FREE" : money(order.delivery_fee)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Tax</span>
                <span>{money(order.tax_amount)}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mt-1">
                <span>Total</span>
                <span style={{ color: "var(--fe-primary)" }}>{money(order.total_amount)}</span>
              </div>
            </div>
          </div>

          <div className="fe-panel p-4">
            <h5 className="fw-bold mb-2">Delivery Address</h5>
            <p className="fw-semibold mb-1">{order.full_name} ({order.phone})</p>
            <p className="text-muted small mb-1">{order.full_shipping_address}</p>
            {order.delivery_notes && (
              <p className="small text-secondary mb-0">
                <i className="bi bi-chat-left-text me-1" />
                {order.delivery_notes}
              </p>
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <div className="fe-panel p-4">
            <h5 className="fw-bold mb-3">Status Timeline</h5>
            <div className="d-grid gap-3">
              {(order.history || []).map((h) => (
                <div key={h.id} className="d-flex gap-3 pb-3 border-bottom">
                  <div className="rounded-circle bg-danger-subtle text-danger d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 32, height: 32 }}>
                    <i className="bi bi-clock-history small" />
                  </div>
                  <div>
                    <div className="fw-bold small">{h.status}</div>
                    <div className="small text-secondary">{h.note}</div>
                    <div className="text-muted" style={{ fontSize: "0.74rem" }}>
                      {h.created_at} • by {h.changed_by}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
