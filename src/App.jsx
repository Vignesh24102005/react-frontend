import React from "react";
import { AppProvider, useApp } from "./context/AppContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import FoodDetailPage from "./pages/FoodDetailPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrdersPage from "./pages/OrdersPage";
import OrderTrackingPage from "./pages/OrderTrackingPage";
import { LoginPage, RegisterPage, ProfilePage } from "./pages/AuthPages";
import AdminDashboardPage from "./pages/AdminDashboardPage";

function RouterView() {
  const { route, loading } = useApp();

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-danger" role="status" />
        <p className="text-muted small mt-2">Loading FoodExpress...</p>
      </div>
    );
  }

  const { path } = route;
  if (path === "/" || path === "") return <HomePage />;
  if (path === "/menu") return <MenuPage />;
  if (path.startsWith("/food/")) return <FoodDetailPage slug={path.replace("/food/", "")} />;
  if (path === "/checkout") return <CheckoutPage />;
  if (path === "/orders") return <OrdersPage />;
  if (path.startsWith("/orders/")) return <OrderTrackingPage orderNumber={path.replace("/orders/", "")} />;
  if (path === "/login") return <LoginPage />;
  if (path === "/register") return <RegisterPage />;
  if (path === "/profile") return <ProfilePage />;
  if (path === "/admin") return <AdminDashboardPage />;

  return <HomePage />;
}

function ToastBanner() {
  const { toast } = useApp();
  if (!toast) return null;
  const icon =
    toast.type === "danger"
      ? "bi-exclamation-circle-fill text-danger"
      : toast.type === "info"
        ? "bi-info-circle-fill text-info"
        : "bi-check-circle-fill text-success";
  return (
    <div className="fe-toast-wrap">
      <div className="fe-toast">
        <i className={`bi ${icon}`} />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <div className="app-shell">
        <Navbar />
        <main className="app-main">
          <RouterView />
        </main>
        <Footer />
        <CartDrawer />
        <ToastBanner />
      </div>
    </AppProvider>
  );
}
