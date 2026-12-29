import React from "react";
import { useApp } from "../context/AppContext";

export default function Footer() {
  const { navigate } = useApp();
  return (
    <footer className="fe-footer mt-5 py-5">
      <div className="container">
        <div className="row g-4 align-items-center">
          <div className="col-md-5">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="fe-brand-icon" style={{ width: 34, height: 34, fontSize: "1rem" }}>
                <i className="bi bi-fire" />
              </span>
              <span className="fs-5 fw-bold text-white">
                Food<span style={{ color: "#FF6B35" }}>Express</span>
              </span>
            </div>
            <p className="small text-secondary mb-3">
              Freshly prepared meals delivered fast to your doorstep with live order tracking and secure checkout.
            </p>
            <div className="d-flex flex-wrap gap-2">
              {["Python", "Django", "MySQL", "React", "Bootstrap 5", "JavaScript"].map((tech) => (
                <span key={tech} className="badge rounded-pill bg-dark border border-secondary text-light fw-normal px-2 py-1">
                  {tech}
                </span>
              ))}
            </div>
          </div>
          <div className="col-6 col-md-3">
            <h6 className="text-white fw-bold mb-2">Explore</h6>
            <ul className="list-unstyled small mb-0 d-grid gap-2">
              <li>
                <a href="#/" className="text-secondary" onClick={(e) => { e.preventDefault(); navigate("/"); }}>
                  Home
                </a>
              </li>
              <li>
                <a href="#/menu" className="text-secondary" onClick={(e) => { e.preventDefault(); navigate("/menu"); }}>
                  Full Menu
                </a>
              </li>
              <li>
                <a href="#/orders" className="text-secondary" onClick={(e) => { e.preventDefault(); navigate("/orders"); }}>
                  Track Orders
                </a>
              </li>
            </ul>
          </div>
          <div className="col-6 col-md-4 text-md-end">
            <h6 className="text-white fw-bold mb-2">Demo Accounts</h6>
            <p className="small text-secondary mb-1">
              Customer: <code className="text-warning">demo</code> / <code className="text-warning">demo123</code>
            </p>
            <p className="small text-secondary mb-3">
              Admin: <code className="text-warning">admin</code> / <code className="text-warning">admin123</code>
            </p>
            <p className="small text-secondary mb-0">© {new Date().getFullYear()} FoodExpress. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
