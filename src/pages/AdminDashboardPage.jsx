import React, { useCallback, useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";
import useDebounce from "../hooks/useDebounce";

export default function AdminDashboardPage() {
  const { user, config, navigate, showToast, money } = useApp();
  const [tab, setTab] = useState("overview");
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [foods, setFoods] = useState([]);
  const [statusChoices, setStatusChoices] = useState([]);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [busy, setBusy] = useState(true);
  const debouncedOrderSearch = useDebounce(orderSearch, 250);

  const loadOrders = useCallback(async (q = "", statusFilter = "") => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (statusFilter) params.set("status", statusFilter);
    const qs = params.toString();
    const ord = await apiRequest(`/api/admin/orders/${qs ? `?${qs}` : ""}`);
    setOrders(ord.orders || []);
    if (ord.status_choices?.length) setStatusChoices(ord.status_choices);
  }, []);

  const loadAll = useCallback(async () => {
    setBusy(true);
    try {
      const [ov, ord, fd] = await Promise.all([
        apiRequest("/api/admin/overview/"),
        apiRequest("/api/admin/orders/"),
        apiRequest("/api/admin/foods/"),
      ]);
      setOverview(ov);
      setOrders(ord.orders || []);
      setStatusChoices(ord.status_choices || ov.status_choices || []);
      setFoods(fd.items || []);
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusy(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user?.is_staff) loadAll();
  }, [user, loadAll]);

  useEffect(() => {
    if (!user?.is_staff || tab !== "orders") return;
    loadOrders(debouncedOrderSearch, orderStatusFilter).catch((err) =>
      showToast(err.message, "danger")
    );
  }, [user, tab, debouncedOrderSearch, orderStatusFilter, loadOrders, showToast]);

  if (!user?.is_staff) {
    return (
      <div className="container py-5 text-center">
        <div className="fe-panel p-5 mx-auto" style={{ maxWidth: 460 }}>
          <i className="bi bi-shield-lock display-4 text-danger" />
          <h4 className="fw-bold mt-3">Administrator Access Required</h4>
          <p className="text-muted small">Sign in with an admin account (e.g. <code>admin</code> / <code>admin123</code>) to access the console.</p>
          <button className="btn btn-fe-primary" onClick={() => navigate("/login")}>Admin Login</button>
        </div>
      </div>
    );
  }

  const updateOrderStatus = async (orderNumber, status) => {
    try {
      const res = await apiRequest(`/api/admin/orders/${orderNumber}/status/`, {
        method: "PATCH",
        body: { status },
      });
      showToast(res.message);
      loadAll();
    } catch (err) {
      showToast(err.message, "danger");
    }
  };

  const toggleFood = async (foodId) => {
    try {
      const res = await apiRequest(`/api/admin/foods/${foodId}/toggle/`, { method: "POST" });
      setFoods((prev) => prev.map((f) => (f.id === foodId ? { ...f, is_available: res.is_available } : f)));
      showToast(res.message);
    } catch (err) {
      showToast(err.message, "danger");
    }
  };

  if (busy && !overview) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-danger" />
      </div>
    );
  }

  const kpis = overview?.kpis || {};
  const maxDaily = Math.max(...(overview?.daily_revenue || []).map((d) => d.value), 1);

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">Admin Console</h1>
          <p className="text-muted small mb-0">Live KPIs, order status workflow, and menu availability control.</p>
        </div>
        <div className="btn-group">
          {["overview", "orders", "menu"].map((t) => (
            <button
              key={t}
              className={`btn btn-sm ${tab === t ? "btn-dark" : "btn-outline-secondary"} text-capitalize px-3`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="row g-3 mb-4 row-cols-2 row-cols-lg-4">
        {[
          { label: "Total Revenue", val: money(kpis.total_revenue), icon: "bi-currency-dollar", color: "text-success" },
          { label: "Total Orders", val: kpis.total_orders, icon: "bi-receipt", color: "text-primary" },
          { label: "Active Orders", val: kpis.active_orders, icon: "bi-fire", color: "text-warning" },
          { label: "Customers", val: kpis.total_customers, icon: "bi-people", color: "text-danger" },
        ].map((kpi) => (
          <div key={kpi.label} className="col">
            <div className="fe-panel p-3 h-100">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="small text-muted">{kpi.label}</span>
                <i className={`bi ${kpi.icon} fs-5 ${kpi.color}`} />
              </div>
              <div className="fs-3 fw-bold">{kpi.val}</div>
            </div>
          </div>
        ))}
      </div>

      {tab === "overview" && (
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="fe-panel p-4 h-100">
              <h5 className="fw-bold mb-2">7-Day Revenue</h5>
              <div className="fe-bar-chart">
                {(overview?.daily_revenue || []).map((day) => {
                  const pct = Math.max(4, Math.round((day.value / maxDaily) * 100));
                  return (
                    <div key={day.label} className="fe-bar-col">
                      <small className="text-muted mb-1" style={{ fontSize: "0.7rem" }}>
                        {config.currency || "$"}{Math.round(day.value)}
                      </small>
                      <div className="fe-bar-fill" style={{ height: `${pct}%` }} title={`${day.label}: ${money(day.value)}`} />
                      <small className="text-muted mt-2" style={{ fontSize: "0.72rem" }}>{day.label}</small>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="fe-panel p-4 h-100">
              <h5 className="fw-bold mb-3">Order Status Breakdown</h5>
              <div className="d-grid gap-3">
                {(overview?.status_breakdown || []).map((st) => (
                  <div key={st.key}>
                    <div className="d-flex justify-content-between small mb-1">
                      <span className="fw-semibold">{st.label}</span>
                      <span className="text-muted">{st.count} ({st.pct}%)</span>
                    </div>
                    <div className="progress" style={{ height: 7 }}>
                      <div className="progress-bar" style={{ width: `${st.pct}%`, background: "var(--fe-primary)" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="col-12">
            <div className="fe-panel p-4">
              <h5 className="fw-bold mb-3">Top-Selling Dishes</h5>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light small">
                    <tr>
                      <th>Dish</th>
                      <th className="text-end">Qty Sold</th>
                      <th className="text-end">Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(overview?.top_items || []).map((ti) => (
                      <tr key={ti.item_name}>
                        <td className="fw-semibold">{ti.item_name}</td>
                        <td className="text-end">{ti.qty_sold}</td>
                        <td className="text-end fw-bold">{money(ti.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="fe-panel p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <h5 className="fw-bold mb-0">Manage Orders ({orders.length})</h5>
            <div className="d-flex flex-wrap align-items-center gap-2">
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ minWidth: 190 }}
                placeholder="Search order #, name, email..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
              />
              <select
                className="form-select form-select-sm"
                style={{ width: "auto" }}
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                {statusChoices.map((sc) => (
                  <option key={sc} value={sc}>
                    {sc}
                  </option>
                ))}
              </select>
              <button className="btn btn-fe-outline btn-sm" onClick={loadAll}>
                <i className="bi bi-arrow-clockwise me-1" /> Refresh
              </button>
            </div>
          </div>
          <div className="table-responsive">
            <table className="table align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <button
                        className="btn btn-link btn-sm p-0 fw-bold text-decoration-none"
                        onClick={() => navigate(`/orders/${o.order_number}`)}
                      >
                        {o.order_number}
                      </button>
                      <div className="text-muted" style={{ fontSize: "0.72rem" }}>{o.created_at}</div>
                    </td>
                    <td>
                      <div className="fw-semibold">{o.full_name}</div>
                      <div className="text-muted">{o.email}</div>
                    </td>
                    <td className="fw-bold">{money(o.total_amount)}</td>
                    <td>
                      <span className={`status-badge ${o.status_badge_class}`}>{o.status}</span>
                    </td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ minWidth: 155 }}
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.order_number, e.target.value)}
                      >
                        {statusChoices.map((sc) => (
                          <option key={sc} value={sc}>
                            {sc}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "menu" && (
        <div className="fe-panel p-4">
          <h5 className="fw-bold mb-3">Menu Availability ({foods.length} items)</h5>
          <div className="table-responsive">
            <table className="table align-middle mb-0 small">
              <thead className="table-light">
                <tr>
                  <th>Dish</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {foods.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {item.image ? (
                          <img src={item.image} alt={item.name} className="rounded-2" style={{ width: 40, height: 40, objectFit: "cover" }} />
                        ) : (
                          <div className="rounded-2 bg-light d-flex align-items-center justify-content-center text-muted" style={{ width: 40, height: 40 }}>
                            <i className="bi bi-image" />
                          </div>
                        )}
                        <span className="fw-semibold">{item.name}</span>
                      </div>
                    </td>
                    <td>{item.category?.name}</td>
                    <td className="fw-bold">{money(item.effective_price)}</td>
                    <td>
                      <span className={`badge ${item.is_available ? "bg-success-subtle text-success" : "bg-secondary-subtle text-secondary"}`}>
                        {item.is_available ? "Available" : "Hidden"}
                      </span>
                    </td>
                    <td className="text-end">
                      <button
                        className={`btn btn-sm ${item.is_available ? "btn-outline-danger" : "btn-outline-success"}`}
                        onClick={() => toggleFood(item.id)}
                      >
                        {item.is_available ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
