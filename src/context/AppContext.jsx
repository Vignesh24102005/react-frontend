import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, setCsrfToken } from "../services/api";

const AppContext = createContext(null);

const EMPTY_CART = {
  items: [],
  total_items: 0,
  subtotal: 0,
  delivery_fee: 0,
  is_free_delivery: false,
  free_delivery_remaining: 35,
  free_delivery_min: 35,
  free_delivery_progress: 0,
  tax_rate: 0.05,
  tax_amount: 0,
  grand_total: 0,
  currency: "$",
};

function parseHash() {
  const raw = window.location.hash.replace(/^#/, "") || "/";
  const [pathPart, queryString] = raw.split("?");
  return {
    path: pathPart.startsWith("/") ? pathPart : `/${pathPart}`,
    params: new URLSearchParams(queryString || ""),
  };
}

export function AppProvider({ children }) {
  const [route, setRoute] = useState(parseHash);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState(EMPTY_CART);
  const [config, setConfig] = useState({ currency: "$", delivery_fee: 3.99, free_delivery_min: 35, tax_rate: 0.05 });
  const [categories, setCategories] = useState([]);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [popularItems, setPopularItems] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [stats, setStats] = useState({ total_dishes: 0, total_categories: 0, total_reviews: 0, avg_rating: 4.8 });
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((to) => {
    const normalized = to.startsWith("/") ? to : `/${to}`;
    if (window.location.hash !== `#${normalized}`) {
      window.location.hash = normalized;
    } else {
      setRoute(parseHash());
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const data = await apiRequest("/api/bootstrap/");
      if (data.csrfToken) setCsrfToken(data.csrfToken);
      setUser(data.user || null);
      setCart(data.cart || EMPTY_CART);
      setConfig(data.config || config);
      setCategories(data.categories || []);
      setFeaturedItems(data.featured_items || []);
      setPopularItems(data.popular_items || []);
      setRecentReviews(data.recent_reviews || []);
      setStats(data.stats || stats);
    } catch (err) {
      showToast(err.message || "Could not connect to Django backend API.", "danger");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refreshBootstrap();
  }, []);

  const addToCart = useCallback(
    async (foodId, quantity = 1) => {
      try {
        const data = await apiRequest("/api/cart/add/", {
          method: "POST",
          body: { food_id: foodId, quantity },
        });
        setCart(data.cart);
        showToast(data.message || "Added to cart!");
      } catch (err) {
        showToast(err.message, "danger");
      }
    },
    [showToast]
  );

  const updateCartItem = useCallback(
    async (itemId, payload) => {
      try {
        const data = await apiRequest(`/api/cart/items/${itemId}/`, {
          method: "POST",
          body: payload,
        });
        setCart(data.cart);
      } catch (err) {
        showToast(err.message, "danger");
      }
    },
    [showToast]
  );

  const removeCartItem = useCallback(
    async (itemId) => {
      try {
        const data = await apiRequest(`/api/cart/items/${itemId}/delete/`, {
          method: "DELETE",
        });
        setCart(data.cart);
        showToast("Item removed from cart.", "info");
      } catch (err) {
        showToast(err.message, "danger");
      }
    },
    [showToast]
  );

  const clearCart = useCallback(async () => {
    try {
      const data = await apiRequest("/api/cart/clear/", { method: "POST" });
      setCart(data.cart);
      showToast("Cart cleared.", "info");
    } catch (err) {
      showToast(err.message, "danger");
    }
  }, [showToast]);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout/", { method: "POST" });
      setUser(null);
      const cartData = await apiRequest("/api/cart/");
      setCart(cartData.cart || EMPTY_CART);
      showToast("Logged out successfully.", "info");
      navigate("/");
    } catch (err) {
      showToast(err.message, "danger");
    }
  }, [navigate, showToast]);

  const money = useCallback(
    (val) => `${config.currency || "$"}${Number(val || 0).toFixed(2)}`,
    [config.currency]
  );

  const value = {
    route,
    navigate,
    loading,
    user,
    setUser,
    cart,
    setCart,
    config,
    categories,
    featuredItems,
    popularItems,
    recentReviews,
    stats,
    cartOpen,
    setCartOpen,
    toast,
    showToast,
    refreshBootstrap,
    addToCart,
    updateCartItem,
    removeCartItem,
    clearCart,
    logout,
    money,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
