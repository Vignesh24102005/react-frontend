import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";
import FoodCard from "../components/FoodCard";

export default function MenuPage() {
  const { route, navigate, categories, config } = useApp();
  const currency = config.currency || "$";
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, num_pages: 1, total: 0 });
  const [busy, setBusy] = useState(true);

  const q = route.params.get("q") || "";
  const category = route.params.get("category") || "";
  const diet = route.params.get("diet") || "";
  const sort = route.params.get("sort") || "featured";
  const maxPrice = route.params.get("max_price") || "";
  const page = Number(route.params.get("page") || 1);

  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  const updateFilter = (updates) => {
    const params = new URLSearchParams(route.params);
    Object.entries(updates).forEach(([k, v]) => {
      if (v === "" || v === null || v === undefined) params.delete(k);
      else params.set(k, String(v));
    });
    if (!("page" in updates)) params.delete("page");
    const qs = params.toString();
    navigate(qs ? `/menu?${qs}` : "/menu");
  };

  useEffect(() => {
    let active = true;
    const load = async () => {
      setBusy(true);
      try {
        const params = new URLSearchParams();
        if (q) params.set("q", q);
        if (category) params.set("category", category);
        if (diet) params.set("diet", diet);
        if (sort) params.set("sort", sort);
        if (maxPrice) params.set("max_price", maxPrice);
        params.set("page", String(page));
        const data = await apiRequest(`/api/foods/?${params.toString()}`);
        if (active) {
          setItems(data.items || []);
          setPagination(data.pagination || { page: 1, num_pages: 1, total: 0 });
        }
      } catch {
        if (active) setItems([]);
      } finally {
        if (active) setBusy(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [q, category, diet, sort, maxPrice, page]);

  const activeCategoryName = categories.find((c) => c.slug === category)?.name;

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="fw-bold mb-1">
            {activeCategoryName ? activeCategoryName : q ? `Results for "${q}"` : "Explore Our Menu"}
          </h1>
          <p className="text-muted small mb-0">{pagination.total} delicious dish(es) found</p>
        </div>
        <form
          className="d-flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            updateFilter({ q: searchInput.trim() });
          }}
        >
          <input
            type="search"
            className="form-control rounded-3"
            placeholder="Search menu..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            style={{ minWidth: 220 }}
          />
          <button type="submit" className="btn btn-fe-primary">
            Search
          </button>
        </form>
      </div>

      {/* Category Pills */}
      <div className="d-flex flex-wrap gap-2 mb-3">
        <button
          className={`fe-pill-btn ${!category ? "active" : ""}`}
          onClick={() => updateFilter({ category: "" })}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`fe-pill-btn ${category === cat.slug ? "active" : ""}`}
            onClick={() => updateFilter({ category: cat.slug })}
          >
            <i className={`bi ${cat.icon} me-1`} />
            {cat.name} ({cat.item_count})
          </button>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div className="fe-panel p-3 mb-4 d-flex flex-wrap gap-3 align-items-center justify-content-between">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="small fw-bold text-muted me-1">Diet:</span>
          {[
            { value: "", label: "All" },
            { value: "veg", label: "Veg" },
            { value: "vegan", label: "Vegan" },
            { value: "non_veg", label: "Non-Veg" },
          ].map((opt) => (
            <button
              key={opt.label}
              className={`btn btn-sm rounded-pill ${diet === opt.value ? "btn-dark" : "btn-outline-secondary"}`}
              onClick={() => updateFilter({ diet: opt.value })}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <select
            className="form-select form-select-sm rounded-3"
            style={{ width: "auto" }}
            value={maxPrice}
            onChange={(e) => updateFilter({ max_price: e.target.value })}
          >
            <option value="">Any Price</option>
            <option value="10">Under {currency}10</option>
            <option value="15">Under {currency}15</option>
            <option value="20">Under {currency}20</option>
            <option value="30">Under {currency}30</option>
          </select>

          <select
            className="form-select form-select-sm rounded-3"
            style={{ width: "auto" }}
            value={sort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
          >
            <option value="featured">Sort: Featured</option>
            <option value="rating">Top Rated</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="name">Name (A-Z)</option>
          </select>

          {(q || category || diet || maxPrice || sort !== "featured") && (
            <button className="btn btn-sm btn-link text-danger text-decoration-none" onClick={() => navigate("/menu")}>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {busy ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" role="status" />
          <p className="text-muted small mt-2">Loading delicious dishes...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="fe-panel text-center py-5">
          <i className="bi bi-search display-4 text-muted opacity-50" />
          <h5 className="fw-bold mt-3">No matching dishes</h5>
          <p className="text-muted small">Try clearing one of your filters or searching another term.</p>
          <button className="btn btn-fe-primary btn-sm" onClick={() => navigate("/menu")}>
            View All Dishes
          </button>
        </div>
      ) : (
        <>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
            {items.map((item) => (
              <div key={item.id} className="col">
                <FoodCard item={item} />
              </div>
            ))}
          </div>

          {pagination.num_pages > 1 && (
            <nav className="mt-4 d-flex justify-content-center">
              <ul className="pagination">
                <li className={`page-item ${!pagination.has_previous ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => updateFilter({ page: page - 1 })}>
                    Previous
                  </button>
                </li>
                {Array.from({ length: pagination.num_pages }, (_, idx) => idx + 1).map((p) => (
                  <li key={p} className={`page-item ${p === pagination.page ? "active" : ""}`}>
                    <button className="page-link" onClick={() => updateFilter({ page: p })}>
                      {p}
                    </button>
                  </li>
                ))}
                <li className={`page-item ${!pagination.has_next ? "disabled" : ""}`}>
                  <button className="page-link" onClick={() => updateFilter({ page: page + 1 })}>
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
