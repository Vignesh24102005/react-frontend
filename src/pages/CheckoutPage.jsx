import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";

export default function CheckoutPage() {
  const { user, cart, setCart, navigate, showToast, money } = useApp();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    delivery_address: "",
    city: "",
    state: "",
    postal_code: "",
    delivery_notes: "",
    payment_method: "cod",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        full_name: prev.full_name || user.display_name || user.username,
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
        delivery_address: prev.delivery_address || user.address || "",
        city: prev.city || user.city || "",
        state: prev.state || user.state || "",
        postal_code: prev.postal_code || user.postal_code || "",
        delivery_notes: prev.delivery_notes || user.delivery_instructions || "",
      }));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <div className="fe-panel p-5 mx-auto" style={{ maxWidth: 480 }}>
          <i className="bi bi-lock display-4 text-danger" />
          <h4 className="fw-bold mt-3">Sign in to Checkout</h4>
          <p className="text-muted small">Your cart items are saved and will stay with you after login.</p>
          <button className="btn btn-fe-primary px-4" onClick={() => navigate("/login")}>
            Login / Register
          </button>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div className="fe-panel p-5 mx-auto" style={{ maxWidth: 480 }}>
          <i className="bi bi-bag-x display-4 text-muted" />
          <h4 className="fw-bold mt-3">Your cart is empty</h4>
          <p className="text-muted small">Add dishes from the menu before placing an order.</p>
          <button className="btn btn-fe-primary px-4" onClick={() => navigate("/menu")}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest("/api/checkout/", { method: "POST", body: form });
      setCart(res.cart);
      showToast(res.message || "Order placed!");
      navigate(`/orders/${res.order.order_number}`);
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setSubmitting(false);
    }
  };

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="container py-4">
      <h1 className="fw-bold mb-4">Checkout</h1>
      <div className="row g-4">
        <div className="col-lg-7">
          <form className="fe-panel p-4" onSubmit={handleSubmit}>
            <h5 className="fw-bold mb-3">Delivery Details</h5>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name *</label>
                <input className="form-control" required value={form.full_name} onChange={setField("full_name")} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Email *</label>
                <input type="email" className="form-control" required value={form.email} onChange={setField("email")} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Phone *</label>
                <input className="form-control" required value={form.phone} onChange={setField("phone")} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Postal Code *</label>
                <input className="form-control" required value={form.postal_code} onChange={setField("postal_code")} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Street Address *</label>
                <textarea className="form-control" rows={2} required value={form.delivery_address} onChange={setField("delivery_address")} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">City *</label>
                <input className="form-control" required value={form.city} onChange={setField("city")} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">State</label>
                <input className="form-control" value={form.state} onChange={setField("state")} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Delivery Notes</label>
                <input
                  className="form-control"
                  placeholder="Apartment number, landmark, ring bell..."
                  value={form.delivery_notes}
                  onChange={setField("delivery_notes")}
                />
              </div>
            </div>

            <h5 className="fw-bold mt-4 mb-3">Payment Method</h5>
            <div className="row g-2 mb-4">
              {[
                { value: "cod", icon: "bi-cash-coin", title: "Cash on Delivery" },
                { value: "card", icon: "bi-credit-card", title: "Card (Simulated)" },
                { value: "upi", icon: "bi-phone", title: "UPI / Wallet" },
              ].map((pm) => (
                <div key={pm.value} className="col-md-4">
                  <button
                    type="button"
                    className={`w-100 p-3 rounded-4 border text-center ${
                      form.payment_method === pm.value
                        ? "border-danger bg-danger-subtle text-danger fw-bold"
                        : "bg-white text-dark"
                    }`}
                    onClick={() => setForm((f) => ({ ...f, payment_method: pm.value }))}
                  >
                    <i className={`bi ${pm.icon} fs-4 d-block mb-1`} />
                    <span className="small">{pm.title}</span>
                  </button>
                </div>
              ))}
            </div>

            <button type="submit" className="btn btn-fe-primary w-100 py-3 fs-6" disabled={submitting}>
              {submitting ? "Placing Order..." : `Place Order • ${money(cart.grand_total)}`}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="fe-panel p-4">
            <h5 className="fw-bold mb-3">Order Summary</h5>
            <div className="d-grid gap-3 mb-3">
              {cart.items.map((item) => (
                <div key={item.id} className="d-flex align-items-center justify-content-between gap-2">
                  <div className="d-flex align-items-center gap-2 min-w-0">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="rounded-3" style={{ width: 48, height: 48, objectFit: "cover" }} />
                    ) : (
                      <div className="rounded-3 bg-light d-flex align-items-center justify-content-center text-muted flex-shrink-0" style={{ width: 48, height: 48 }}>
                        <i className="bi bi-image" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="fw-semibold small text-truncate">{item.name}</div>
                      <div className="text-muted" style={{ fontSize: "0.76rem" }}>Qty: {item.quantity} × {money(item.unit_price)}</div>
                    </div>
                  </div>
                  <span className="fw-bold small">{money(item.line_total)}</span>
                </div>
              ))}
            </div>
            <div className="border-top pt-3 d-grid gap-2 small">
              <div className="d-flex justify-content-between">
                <span className="text-muted">Subtotal</span>
                <span>{money(cart.subtotal)}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Delivery Fee</span>
                <span className={cart.is_free_delivery ? "text-success fw-semibold" : ""}>
                  {cart.is_free_delivery ? "FREE" : money(cart.delivery_fee)}
                </span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Tax ({Math.round(cart.tax_rate * 100)}%)</span>
                <span>{money(cart.tax_amount)}</span>
              </div>
              <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mt-1">
                <span>Total</span>
                <span style={{ color: "var(--fe-primary)" }}>{money(cart.grand_total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
