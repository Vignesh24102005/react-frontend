import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";

export function LoginPage() {
  const { setUser, setCart, navigate, showToast } = useApp();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submitLogin = async (u, p) => {
    setBusy(true);
    try {
      const res = await apiRequest("/api/auth/login/", {
        method: "POST",
        body: { username: u, password: p },
      });
      setUser(res.user);
      setCart(res.cart);
      showToast(res.message);
      navigate(res.user.is_staff ? "/admin" : "/");
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="fe-panel p-4 p-md-5 mx-auto" style={{ maxWidth: 460 }}>
        <div className="text-center mb-4">
          <span className="fe-brand-icon mb-2">
            <i className="bi bi-fire" />
          </span>
          <h3 className="fw-bold mb-1">Welcome Back</h3>
          <p className="text-muted small mb-0">Sign in with your username or email to order faster.</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitLogin(username, password);
          }}
          className="d-grid gap-3"
        >
          <div>
            <label className="form-label small fw-semibold">Username or Email</label>
            <input
              className="form-control"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="demo or demo@example.com"
            />
          </div>
          <div>
            <label className="form-label small fw-semibold">Password</label>
            <input
              type="password"
              className="form-control"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-fe-primary py-2" disabled={busy}>
            {busy ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top">
          <div className="small text-muted text-center mb-2">Quick Demo Login</div>
          <div className="d-flex gap-2">
            <button
              className="btn btn-fe-outline btn-sm flex-fill"
              disabled={busy}
              onClick={() => submitLogin("demo", "demo123")}
            >
              Customer (demo)
            </button>
            <button
              className="btn btn-fe-outline btn-sm flex-fill"
              disabled={busy}
              onClick={() => submitLogin("admin", "admin123")}
            >
              Admin (admin)
            </button>
          </div>
        </div>

        <p className="small text-center text-muted mt-4 mb-0">
          New to FoodExpress?{" "}
          <a href="#/register" onClick={(e) => { e.preventDefault(); navigate("/register"); }} className="fw-semibold">
            Create an account
          </a>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { setUser, setCart, navigate, showToast } = useApp();
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    phone: "",
    password: "",
  });
  const [busy, setBusy] = useState(false);

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest("/api/auth/register/", { method: "POST", body: form });
      setUser(res.user);
      setCart(res.cart);
      showToast(res.message);
      navigate("/");
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="fe-panel p-4 p-md-5 mx-auto" style={{ maxWidth: 520 }}>
        <div className="text-center mb-4">
          <h3 className="fw-bold mb-1">Create Account</h3>
          <p className="text-muted small mb-0">Join FoodExpress for fast ordering &amp; live tracking.</p>
        </div>
        <form onSubmit={handleSubmit} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">First Name</label>
            <input className="form-control" value={form.first_name} onChange={setField("first_name")} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Last Name</label>
            <input className="form-control" value={form.last_name} onChange={setField("last_name")} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Username *</label>
            <input className="form-control" required value={form.username} onChange={setField("username")} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Phone</label>
            <input className="form-control" value={form.phone} onChange={setField("phone")} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Email *</label>
            <input type="email" className="form-control" required value={form.email} onChange={setField("email")} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Password * (min 6 chars)</label>
            <input type="password" className="form-control" minLength={6} required value={form.password} onChange={setField("password")} />
          </div>
          <div className="col-12">
            <button type="submit" className="btn btn-fe-primary w-100 py-2" disabled={busy}>
              {busy ? "Creating account..." : "Create Account"}
            </button>
          </div>
        </form>
        <p className="small text-center text-muted mt-4 mb-0">
          Already have an account?{" "}
          <a href="#/login" onClick={(e) => { e.preventDefault(); navigate("/login"); }} className="fw-semibold">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, setUser, navigate, showToast } = useApp();
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    postal_code: "",
    delivery_instructions: "",
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        state: user.state || "",
        postal_code: user.postal_code || "",
        delivery_instructions: user.delivery_instructions || "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <button className="btn btn-fe-primary" onClick={() => navigate("/login")}>Sign In</button>
      </div>
    );
  }

  const setField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest("/api/auth/profile/", { method: "PATCH", body: form });
      setUser(res.user);
      showToast(res.message);
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-4">
      <div className="fe-panel p-4 p-md-5 mx-auto" style={{ maxWidth: 680 }}>
        <h2 className="fw-bold mb-1">My Profile</h2>
        <p className="text-muted small mb-4">Signed in as <strong>@{user.username}</strong></p>

        <form onSubmit={handleSave} className="row g-3">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">First Name</label>
            <input className="form-control" value={form.first_name} onChange={setField("first_name")} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Last Name</label>
            <input className="form-control" value={form.last_name} onChange={setField("last_name")} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Email</label>
            <input type="email" className="form-control" value={form.email} onChange={setField("email")} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">Phone</label>
            <input className="form-control" value={form.phone} onChange={setField("phone")} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Default Address</label>
            <textarea className="form-control" rows={2} value={form.address} onChange={setField("address")} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">City</label>
            <input className="form-control" value={form.city} onChange={setField("city")} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">State</label>
            <input className="form-control" value={form.state} onChange={setField("state")} />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold">Postal Code</label>
            <input className="form-control" value={form.postal_code} onChange={setField("postal_code")} />
          </div>
          <div className="col-12">
            <label className="form-label small fw-semibold">Delivery Instructions</label>
            <input className="form-control" value={form.delivery_instructions} onChange={setField("delivery_instructions")} />
          </div>
          <div className="col-12 mt-3">
            <button type="submit" className="btn btn-fe-primary px-4" disabled={busy}>
              {busy ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
