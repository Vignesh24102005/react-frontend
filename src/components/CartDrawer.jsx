import React from "react";
import { useApp } from "../context/AppContext";

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartItem, removeCartItem, clearCart, navigate, money } = useApp();

  if (!cartOpen) return null;

  return (
    <div className="fe-drawer-backdrop" onClick={() => setCartOpen(false)}>
      <div className="fe-drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
          <div>
            <h5 className="fw-bold mb-0">
              <i className="bi bi-bag-fill text-danger me-2" />
              Your Cart
            </h5>
            <small className="text-muted">{cart.total_items} item(s) selected</small>
          </div>
          <button className="btn btn-sm btn-light rounded-circle" onClick={() => setCartOpen(false)}>
            <i className="bi bi-x-lg" />
          </button>
        </div>

        {/* Free delivery bar */}
        {cart.total_items > 0 && (
          <div className="px-3 py-2 border-bottom" style={{ background: "#FFF8F5" }}>
            <div className="d-flex justify-content-between small fw-semibold mb-1">
              {cart.is_free_delivery ? (
                <span className="text-success">
                  <i className="bi bi-check-circle-fill me-1" />
                  Unlocked FREE delivery!
                </span>
              ) : (
                <span>Add {money(cart.free_delivery_remaining)} more for free delivery</span>
              )}
              <span>{cart.free_delivery_progress}%</span>
            </div>
            <div className="progress" style={{ height: 6 }}>
              <div
                className="progress-bar"
                style={{
                  width: `${cart.free_delivery_progress}%`,
                  background: cart.is_free_delivery ? "#16A34A" : "#F05423",
                }}
              />
            </div>
          </div>
        )}

        <div className="flex-grow-1 overflow-auto p-3">
          {cart.items.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-bag-x display-3 text-muted opacity-50" />
              <h6 className="fw-bold mt-3">Your cart is empty</h6>
              <p className="small text-muted">Explore our delicious dishes and add something tasty.</p>
              <button
                className="btn btn-fe-primary btn-sm"
                onClick={() => {
                  setCartOpen(false);
                  navigate("/menu");
                }}
              >
                Browse Menu
              </button>
            </div>
          ) : (
            <div className="d-grid gap-3">
              {cart.items.map((item) => (
                <div key={item.id} className="d-flex gap-3 align-items-center pb-3 border-bottom">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="rounded-3"
                      style={{ width: 64, height: 64, objectFit: "cover", background: "#f3f1ec" }}
                    />
                  ) : (
                    <div
                      className="rounded-3 bg-light d-flex align-items-center justify-content-center text-muted flex-shrink-0"
                      style={{ width: 64, height: 64 }}
                    >
                      <i className="bi bi-image fs-4" />
                    </div>
                  )}
                  <div className="flex-grow-1 min-w-0">
                    <div className="d-flex justify-content-between align-items-start gap-2">
                      <h6 className="fw-bold mb-0 text-truncate small">{item.name}</h6>
                      <button
                        className="btn btn-sm p-0 text-muted"
                        onClick={() => removeCartItem(item.id)}
                        title="Remove"
                      >
                        <i className="bi bi-trash3" />
                      </button>
                    </div>
                    <small className="text-muted">{money(item.unit_price)} each</small>
                    <div className="d-flex justify-content-between align-items-center mt-2">
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-secondary py-0 px-2"
                          onClick={() => updateCartItem(item.id, { action: "decrease" })}
                        >
                          −
                        </button>
                        <span className="btn btn-light py-0 px-2 fw-bold disabled text-dark">
                          {item.quantity}
                        </span>
                        <button
                          className="btn btn-outline-secondary py-0 px-2"
                          onClick={() => updateCartItem(item.id, { action: "increase" })}
                        >
                          +
                        </button>
                      </div>
                      <span className="fw-bold small">{money(item.line_total)}</span>
                    </div>
                  </div>
                </div>
              ))}
              <button className="btn btn-link btn-sm text-danger text-decoration-none p-0 justify-self-start" onClick={clearCart}>
                <i className="bi bi-trash me-1" />
                Clear Cart
              </button>
            </div>
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="p-3 border-top bg-light">
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-muted">Subtotal</span>
              <span className="fw-semibold">{money(cart.subtotal)}</span>
            </div>
            <div className="d-flex justify-content-between small mb-1">
              <span className="text-muted">Delivery</span>
              <span className={cart.is_free_delivery ? "text-success fw-semibold" : "fw-semibold"}>
                {cart.is_free_delivery ? "FREE" : money(cart.delivery_fee)}
              </span>
            </div>
            <div className="d-flex justify-content-between small mb-2">
              <span className="text-muted">Tax ({Math.round(cart.tax_rate * 100)}%)</span>
              <span className="fw-semibold">{money(cart.tax_amount)}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold fs-5 border-top pt-2 mb-3">
              <span>Total</span>
              <span style={{ color: "var(--fe-primary)" }}>{money(cart.grand_total)}</span>
            </div>
            <button
              className="btn btn-fe-primary w-100 py-2"
              onClick={() => {
                setCartOpen(false);
                navigate("/checkout");
              }}
            >
              Proceed to Checkout
              <i className="bi bi-arrow-right ms-2" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
