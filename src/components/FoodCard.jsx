import React, { useState } from "react";
import { useApp } from "../context/AppContext";

export default function FoodCard({ item }) {
  const { navigate, addToCart, money } = useApp();
  const [adding, setAdding] = useState(false);

  const handleAdd = async (e) => {
    e.stopPropagation();
    setAdding(true);
    await addToCart(item.id, 1);
    setAdding(false);
  };

  return (
    <div className="fe-food-card">
      <div className="fe-food-media" onClick={() => navigate(`/food/${item.slug}`)}>
        {item.image ? (
          <img src={item.image} alt={item.name} loading="lazy" />
        ) : (
          <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted">
            <i className="bi bi-image fs-1" />
          </div>
        )}
        <span className={`fe-diet-pill fe-diet-${item.diet_type}`}>
          <i className="bi bi-circle-fill me-1" style={{ fontSize: "0.52rem" }} />
          {item.diet_label}
        </span>
        {item.has_discount && (
          <span className="fe-discount-pill">{item.discount_percent}% OFF</span>
        )}
        {item.avg_rating > 0 && (
          <span className="fe-rating-chip">
            <i className="bi bi-star-fill text-warning me-1" />
            {item.avg_rating.toFixed(1)}
            {item.review_count > 0 && <span className="opacity-75 ms-1">({item.review_count})</span>}
          </span>
        )}
      </div>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center small text-muted mb-1">
          <span>{item.category?.name}</span>
          <span>
            <i className="bi bi-clock me-1" />
            {item.prep_time_mins}m
          </span>
        </div>

        <h6
          className="fw-bold mb-1 text-truncate"
          style={{ cursor: "pointer" }}
          onClick={() => navigate(`/food/${item.slug}`)}
          title={item.name}
        >
          {item.name}
        </h6>

        <p className="small text-muted mb-3 flex-grow-1" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          {item.description}
        </p>

        <div className="d-flex align-items-center justify-content-between pt-2 border-top">
          <div>
            <span className="fe-price-now">{money(item.effective_price)}</span>
            {item.has_discount && (
              <span className="fe-price-old ms-2">{money(item.price)}</span>
            )}
          </div>
          <button
            type="button"
            className="btn btn-fe-primary btn-sm px-3 py-2"
            disabled={adding || !item.is_available}
            onClick={handleAdd}
          >
            {adding ? (
              <span className="spinner-border spinner-border-sm" />
            ) : (
              <>
                <i className="bi bi-plus-lg me-1" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
