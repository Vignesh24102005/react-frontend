import React, { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { useApp } from "../context/AppContext";
import FoodCard from "../components/FoodCard";

export default function FoodDetailPage({ slug }) {
  const { navigate, addToCart, user, showToast, money } = useApp();
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(true);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setBusy(true);
    apiRequest(`/api/foods/${slug}/`)
      .then((res) => {
        if (!active) return;
        setData(res);
        setQty(1);
        if (res.user_review) {
          setRating(res.user_review.rating);
          setComment(res.user_review.comment);
        } else {
          setRating(5);
          setComment("");
        }
      })
      .catch(() => {
        if (active) setData(null);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest(`/api/foods/${slug}/review/`, {
        method: "POST",
        body: { rating, comment },
      });
      setData((prev) => ({
        ...prev,
        reviews: res.reviews,
        item: { ...prev.item, avg_rating: res.avg_rating, review_count: res.review_count },
      }));
      showToast(res.message || "Review saved!");
    } catch (err) {
      showToast(err.message, "danger");
    } finally {
      setSubmitting(false);
    }
  };

  if (busy) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-danger" />
      </div>
    );
  }

  if (!data?.item) {
    return (
      <div className="container py-5 text-center">
        <h4 className="fw-bold">Dish not found</h4>
        <button className="btn btn-fe-primary mt-2" onClick={() => navigate("/menu")}>
          Back to Menu
        </button>
      </div>
    );
  }

  const { item, reviews, related_items, order_count } = data;

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item">
            <a href="#/" onClick={(e) => { e.preventDefault(); navigate("/"); }}>Home</a>
          </li>
          <li className="breadcrumb-item">
            <a href={`#/menu?category=${item.category.slug}`} onClick={(e) => { e.preventDefault(); navigate(`/menu?category=${item.category.slug}`); }}>
              {item.category.name}
            </a>
          </li>
          <li className="breadcrumb-item active">{item.name}</li>
        </ol>
      </nav>

      <div className="fe-panel p-4 mb-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-6">
            <div className="position-relative rounded-4 overflow-hidden bg-light" style={{ maxHeight: 420 }}>
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-100 h-100"
                  style={{ objectFit: "cover", maxHeight: 420 }}
                />
              ) : (
                <div className="w-100 d-flex align-items-center justify-content-center text-muted" style={{ height: 320 }}>
                  <i className="bi bi-image display-1" />
                </div>
              )}
              {item.has_discount && (
                <span className="fe-discount-pill fs-6 px-3 py-1">{item.discount_percent}% OFF</span>
              )}
            </div>
          </div>

          <div className="col-lg-6">
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className="badge bg-light text-dark border">{item.category.name}</span>
              <span className={`badge bg-light border fe-diet-${item.diet_type}`}>{item.diet_label}</span>
              {order_count > 0 && (
                <span className="badge bg-warning-subtle text-warning-emphasis">{order_count} orders</span>
              )}
            </div>

            <h1 className="fw-bold mb-2">{item.name}</h1>

            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="text-warning fw-bold">
                <i className="bi bi-star-fill me-1" />
                {item.avg_rating > 0 ? item.avg_rating.toFixed(1) : "New"}
              </span>
              <span className="text-muted small">{item.review_count} review(s)</span>
            </div>

            <p className="text-secondary mb-4">{item.description}</p>

            <div className="row g-2 mb-4 text-center">
              <div className="col-4">
                <div className="p-2 rounded-3 bg-light">
                  <i className="bi bi-clock text-danger" />
                  <div className="small fw-bold">{item.prep_time_mins} mins</div>
                  <div className="text-muted" style={{ fontSize: "0.72rem" }}>Prep Time</div>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded-3 bg-light">
                  <i className="bi bi-fire text-danger" />
                  <div className="small fw-bold">{item.calories || 350} kcal</div>
                  <div className="text-muted" style={{ fontSize: "0.72rem" }}>Energy</div>
                </div>
              </div>
              <div className="col-4">
                <div className="p-2 rounded-3 bg-light">
                  <i className="bi bi-thermometer-half text-danger" />
                  <div className="small fw-bold">{item.spice_label}</div>
                  <div className="text-muted" style={{ fontSize: "0.72rem" }}>Spice Level</div>
                </div>
              </div>
            </div>

            {item.ingredients?.length > 0 && (
              <div className="mb-4">
                <div className="small fw-bold text-muted mb-2">Key Ingredients</div>
                <div className="d-flex flex-wrap gap-2">
                  {item.ingredients.map((ing) => (
                    <span key={ing} className="badge rounded-pill bg-light text-dark border fw-normal px-3 py-2">
                      {ing}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="d-flex flex-wrap align-items-center gap-3 pt-3 border-top">
              <div>
                <span className="fs-2 fw-bold">{money(item.effective_price)}</span>
                {item.has_discount && (
                  <span className="fe-price-old ms-2 fs-5">{money(item.price)}</span>
                )}
              </div>

              <div className="btn-group ms-auto">
                <button className="btn btn-outline-secondary px-3" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span className="btn btn-light fw-bold px-3 disabled text-dark">{qty}</span>
                <button className="btn btn-outline-secondary px-3" onClick={() => setQty((q) => Math.min(20, q + 1))}>
                  +
                </button>
              </div>

              <button
                className="btn btn-fe-primary px-4 py-2"
                disabled={!item.is_available}
                onClick={() => addToCart(item.id, qty)}
              >
                <i className="bi bi-bag-plus me-2" />
                {item.is_available ? `Add • ${money(item.effective_price * qty)}` : "Unavailable"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="row g-4 mb-5">
        <div className="col-lg-5">
          <div className="fe-panel p-4 h-100">
            <h5 className="fw-bold mb-3">Rate this Dish</h5>
            {user ? (
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Rating</label>
                  <div className="d-flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        className={`btn btn-sm ${star <= rating ? "btn-warning" : "btn-outline-secondary"}`}
                        onClick={() => setRating(star)}
                      >
                        {star} ★
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Your Review</label>
                  <textarea
                    className="form-control rounded-3"
                    rows={3}
                    required
                    minLength={5}
                    placeholder="Share how it tasted..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn btn-fe-primary btn-sm px-4" disabled={submitting}>
                  {submitting ? "Saving..." : "Submit Review"}
                </button>
              </form>
            ) : (
              <div>
                <p className="text-muted small">Please sign in to leave a rating and review.</p>
                <button className="btn btn-fe-outline btn-sm" onClick={() => navigate("/login")}>
                  Sign In
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-7">
          <div className="fe-panel p-4 h-100">
            <h5 className="fw-bold mb-3">Customer Reviews ({reviews.length})</h5>
            {reviews.length === 0 ? (
              <p className="text-muted small mb-0">No reviews yet. Be the first to rate this dish!</p>
            ) : (
              <div className="d-grid gap-3">
                {reviews.map((r) => (
                  <div key={r.id} className="pb-3 border-bottom">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-bold small">{r.user_name}</span>
                      <span className="small text-muted">{r.created_at}</span>
                    </div>
                    <div className="text-warning small mb-1">
                      {"★".repeat(r.rating)}
                      <span className="text-muted opacity-25">{"★".repeat(5 - r.rating)}</span>
                    </div>
                    <p className="small text-secondary mb-0">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related */}
      {related_items?.length > 0 && (
        <section>
          <h4 className="fw-bold mb-3">You Might Also Like</h4>
          <div className="row g-4 row-cols-1 row-cols-sm-2 row-cols-lg-4">
            {related_items.map((rel) => (
              <div key={rel.id} className="col">
                <FoodCard item={rel} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
