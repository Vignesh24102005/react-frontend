import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import FoodCard from "../components/FoodCard";

export default function HomePage() {
  const { navigate, categories, featuredItems, popularItems, recentReviews, stats, money } = useApp();
  const [heroQuery, setHeroQuery] = useState("");

  const heroDish = featuredItems[0] || popularItems[0];

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/menu?q=${encodeURIComponent(q)}` : "/menu");
  };

  return (
    <div className="container py-4">
      {/* Hero */}
      <section className="fe-hero p-4 p-lg-5 mb-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-7">
            <span className="fe-hero-chip mb-3">
              <i className="bi bi-lightning-charge-fill" />
              Powered by React + Django + MySQL
            </span>
            <h1 className="display-5 fw-bold mb-3" style={{ letterSpacing: "-0.03em" }}>
              Craving something <span style={{ color: "#FF7A45" }}>fresh &amp; hot</span>? Delivered in minutes.
            </h1>
            <p className="text-light opacity-75 fs-6 mb-4" style={{ maxWidth: 540 }}>
              Explore {stats.total_dishes}+ chef-crafted dishes across {stats.total_categories} categories with instant cart updates, secure checkout, and live 5-step order tracking.
            </p>

            <form className="fe-hero-search d-flex gap-2 mb-4" style={{ maxWidth: 520 }} onSubmit={handleHeroSearch}>
              <div className="d-flex align-items-center flex-grow-1 ps-3">
                <i className="bi bi-search text-muted me-2" />
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search biryani, pizza, burgers, desserts..."
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-fe-primary px-4">
                Explore
              </button>
            </form>

            <div className="d-flex flex-wrap gap-4">
              <div>
                <div className="fs-4 fw-bold text-white">{stats.total_dishes}+</div>
                <div className="small text-light opacity-75">Fresh Dishes</div>
              </div>
              <div>
                <div className="fs-4 fw-bold text-white">
                  {stats.avg_rating} <i className="bi bi-star-fill text-warning fs-6" />
                </div>
                <div className="small text-light opacity-75">{stats.total_reviews} Reviews</div>
              </div>
              <div>
                <div className="fs-4 fw-bold text-white">30 min</div>
                <div className="small text-light opacity-75">Avg. Delivery</div>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            {heroDish && (
              <div
                className="fe-hero-img-card position-relative"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/food/${heroDish.slug}`)}
              >
                {heroDish.image ? (
                  <img src={heroDish.image} alt={heroDish.name} />
                ) : (
                  <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-dark text-secondary">
                    <i className="bi bi-image display-3" />
                  </div>
                )}
                <div
                  className="position-absolute bottom-0 start-0 end-0 p-3"
                  style={{ background: "linear-gradient(transparent, rgba(0,0,0,0.85))" }}
                >
                  <span className="badge bg-warning text-dark mb-1">Chef&apos;s Pick</span>
                  <div className="d-flex justify-content-between align-items-center">
                    <div className="fw-bold fs-5 text-white">{heroDish.name}</div>
                    <div className="fw-bold fs-5 text-warning">{money(heroDish.effective_price)}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <div>
            <h2 className="fw-bold mb-1">Browse Categories</h2>
            <p className="text-muted small mb-0">Pick a mood and jump straight into freshly prepared dishes.</p>
          </div>
          <button className="btn btn-fe-outline btn-sm" onClick={() => navigate("/menu")}>
            View Full Menu <i className="bi bi-arrow-right ms-1" />
          </button>
        </div>
        <div className="row g-3 row-cols-2 row-cols-sm-3 row-cols-lg-6">
          {categories.map((cat) => (
            <div key={cat.id} className="col">
              <div className="fe-cat-card" onClick={() => navigate(`/menu?category=${cat.slug}`)}>
                <div className="fe-cat-icon">
                  {cat.image ? (
                    <img src={cat.image} alt={cat.name} />
                  ) : (
                    <i className={`bi ${cat.icon}`} />
                  )}
                </div>
                <div className="fw-bold small">{cat.name}</div>
                <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                  {cat.item_count} dish{cat.item_count === 1 ? "" : "es"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Dishes */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end mb-3">
          <div>
            <h2 className="fw-bold mb-1">Featured Dishes</h2>
            <p className="text-muted small mb-0">Handpicked customer favorites sizzling in our kitchen right now.</p>
          </div>
          <button className="btn btn-fe-outline btn-sm" onClick={() => navigate("/menu?sort=featured")}>
            See All
          </button>
        </div>
        <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
          {featuredItems.slice(0, 4).map((item) => (
            <div key={item.id} className="col">
              <FoodCard item={item} />
            </div>
          ))}
        </div>
      </section>

      {/* Popular Dishes */}
      {popularItems.length > 0 && (
        <section className="mb-5">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <div>
              <h2 className="fw-bold mb-1">Most Popular</h2>
              <p className="text-muted small mb-0">Top-ordered classics rated highly by FoodExpress diners.</p>
            </div>
            <button className="btn btn-fe-outline btn-sm" onClick={() => navigate("/menu?sort=rating")}>
              Top Rated
            </button>
          </div>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
            {popularItems.slice(0, 4).map((item) => (
              <div key={item.id} className="col">
                <FoodCard item={item} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      {recentReviews.length > 0 && (
        <section className="mb-3">
          <h2 className="fw-bold mb-3">What Diners Say</h2>
          <div className="row g-3 row-cols-1 row-cols-md-3">
            {recentReviews.slice(0, 3).map((r) => (
              <div key={r.id} className="col">
                <div className="fe-panel p-4 h-100 d-flex flex-column">
                  <div className="text-warning mb-2">
                    {"★".repeat(r.rating)}
                    <span className="text-muted opacity-25">{"★".repeat(5 - r.rating)}</span>
                  </div>
                  <p className="small text-secondary flex-grow-1 mb-3">&ldquo;{r.comment}&rdquo;</p>
                  <div className="d-flex justify-content-between align-items-center pt-2 border-top small">
                    <span className="fw-bold">{r.user_name}</span>
                    <button
                      className="btn btn-link btn-sm p-0 text-decoration-none"
                      onClick={() => navigate(`/food/${r.food_slug}`)}
                    >
                      {r.food_name}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
