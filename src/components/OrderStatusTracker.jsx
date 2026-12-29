import React from "react";

const STEPS = [
  { name: "Pending", icon: "bi-receipt", desc: "Order received" },
  { name: "Confirmed", icon: "bi-check2-circle", desc: "Kitchen confirmed" },
  { name: "Preparing", icon: "bi-fire", desc: "Freshly cooking" },
  { name: "Out for Delivery", icon: "bi-bicycle", desc: "Rider on the way" },
  { name: "Delivered", icon: "bi-house-check", desc: "Enjoy your meal!" },
];

export default function OrderStatusTracker({ currentStep, status }) {
  if (status === "Cancelled") {
    return (
      <div className="alert alert-danger rounded-4 d-flex align-items-center gap-3 mb-0">
        <i className="bi bi-x-circle-fill fs-3" />
        <div>
          <div className="fw-bold">Order Cancelled</div>
          <div className="small">This order has been cancelled. If you paid online, a refund has been initiated.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fe-stepper py-2">
      {STEPS.map((step, idx) => {
        const cls = idx < currentStep ? "done" : idx === currentStep ? "active" : "";
        return (
          <div key={step.name} className={`fe-step ${cls}`}>
            <div className="fe-step-circle">
              <i className={`bi ${idx < currentStep ? "bi-check-lg" : step.icon}`} />
            </div>
            <div>
              <div className={`small fw-bold ${idx <= currentStep ? "text-dark" : "text-muted"}`}>
                {step.name}
              </div>
              <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                {step.desc}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
