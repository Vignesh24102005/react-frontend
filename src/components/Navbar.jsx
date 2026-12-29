import React, { useState } from "react";
import { useApp } from "../context/AppContext";

export default function Navbar() {
  const { route, navigate, user, cart, setCartOpen, logout } = useApp();
  const [search, setSearch] = useState(route.params.get("q") || "");

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/menu?q=${encodeURIComponent(q)}` : "/menu");
  };

  const isActive = (path) => route.path === path;

  return (
    <nav className="navbar navbar-expand-lg fe-navbar sticky-top py-2">
      <div className="container">
        <a
          className="fe-brand"
          onClick={(e) => {
            e.preventDefault();
            navigate("/");
          }}
          href="#/"
        >
          <span className="fe-brand-icon">
            <i className="bi bi-fire" />
          </span>
          <span>
            Food<span className="accent">Express</span>
          </span>
        </a>

        <div className="d-flex align-items-center gap-2 d-lg-none">
          <button
            className="fe-cart-btn py-2 px-3"
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open cart"
          >
            <i className="bi bi-bag-fill" />
            <span className="fe-cart-badge">{cart.total_items}</span>
          </button>
          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#feReactNav"
          >
            <span className="navbar-toggler-icon" />
          </button>
        </div>

        <div className="collapse navbar-collapse" id="feReactNav">
          <ul className="navbar-nav me-auto ms-lg-4 gap-1 mt-3 mt-lg-0">
            <li className="nav-item">
              <button
                type="button"
                className={`fe-nav-link ${isActive("/") ? "active" : ""}`}
                onClick={() => navigate("/")}
              >
                Home
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                className={`fe-nav-link ${isActive("/menu") ? "active" : ""}`}
                onClick={() => navigate("/menu")}
              >
                Menu
              </button>
            </li>
            {user && (
              <li className="nav-item">
                <button
                  type="button"
                  className={`fe-nav-link ${isActive("/orders") ? "active" : ""}`}
                  onClick={() => navigate("/orders")}
                >
                  My Orders
                </button>
              </li>
            )}
            {user?.is_staff && (
              <li className="nav-item">
                <button
                  type="button"
                  className={`fe-nav-link ${isActive("/admin") ? "active" : ""}`}
                  onClick={() => navigate("/admin")}
                >
                  <i className="bi bi-speedometer2 me-1" />
                  Admin
                </button>
              </li>
            )}
          </ul>

          <form className="fe-nav-search d-flex align-items-center me-lg-3 my-2 my-lg-0" onSubmit={handleSearch}>
            <i className="bi bi-search text-muted me-2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes..."
            />
          </form>

          <div className="d-flex align-items-center gap-2 pb-2 pb-lg-0">
            <button
              className="fe-cart-btn d-none d-lg-inline-flex"
              type="button"
              onClick={() => setCartOpen(true)}
            >
              <i className="bi bi-bag-fill" />
              <span>Cart</span>
              <span className="fe-cart-badge">{cart.total_items}</span>
            </button>

            {user ? (
              <div className="dropdown">
                <button
                  className="btn btn-fe-outline btn-sm dropdown-toggle d-flex align-items-center gap-2 py-2"
                  type="button"
                  data-bs-toggle="dropdown"
                >
                  <i className="bi bi-person-circle" />
                  <span>{user.first_name || user.username}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end border-0 shadow-lg rounded-4 p-2">
                  <li>
                    <button className="dropdown-item rounded-3 py-2" onClick={() => navigate("/profile")}>
                      <i className="bi bi-person me-2" />
                      My Profile
                    </button>
                  </li>
                  <li>
                    <button className="dropdown-item rounded-3 py-2" onClick={() => navigate("/orders")}>
                      <i className="bi bi-receipt me-2" />
                      Order History
                    </button>
                  </li>
                  {user.is_staff && (
                    <li>
                      <button className="dropdown-item rounded-3 py-2" onClick={() => navigate("/admin")}>
                        <i className="bi bi-speedometer2 me-2" />
                        Admin Console
                      </button>
                    </li>
                  )}
                  <li>
                    <hr className="dropdown-divider" />
                  </li>
                  <li>
                    <button className="dropdown-item rounded-3 py-2 text-danger" onClick={logout}>
                      <i className="bi bi-box-arrow-right me-2" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <button className="btn btn-fe-outline btn-sm py-2 px-3" onClick={() => navigate("/login")}>
                  Login
                </button>
                <button className="btn btn-fe-primary btn-sm py-2 px-3" onClick={() => navigate("/register")}>
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
