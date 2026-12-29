# FoodExpress Frontend – React + Vite + Bootstrap 5

Standalone React frontend package for **FoodExpress – Online Food Ordering & Delivery System**. Connects to the **FoodExpress Django REST API** backend.

## Tech Stack
- React 19
- Vite 6
- Bootstrap 5.3 & Bootstrap Icons
- HTML5, CSS3, JavaScript (ES Modules)
- Context API (`AppContext`) for global auth, cart, routing & toast notifications
- Custom Hooks (`useOrderPolling`, `useDebounce`)

## Folder Structure
```text
frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/             # Brand SVG mark
│   ├── components/         # Navbar, Footer, FoodCard, CartDrawer, OrderStatusTracker
│   ├── context/            # AppContext.jsx
│   ├── hooks/              # useOrderPolling.js, useDebounce.js
│   ├── pages/              # Home, Menu, FoodDetail, Checkout, Orders, Tracking, Auth, Admin
│   ├── services/           # api.js (CSRF-aware API client with VITE_API_BASE_URL support)
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
├── .env.example
└── .gitignore
```

## Quick Start

### 1. Ensure Backend Is Running
Start the Django backend server on `http://127.0.0.1:8000` (from `../backend/`).

### 2. Install Dependencies
```powershell
npm install
```

### 3. Configure API URL (Optional)
Copy `.env.example` to `.env` only if you want to point to a different backend URL:
```powershell
copy .env.example .env
```
By default, `vite.config.js` automatically proxies `/api` and `/media` requests to `http://127.0.0.1:8000` so cookies and CSRF tokens work seamlessly on `http://localhost:5173`.

### 4. Start Development Server
```powershell
npm run dev
```
Open **http://localhost:5173/** in your browser!

### 5. Build for Production
```powershell
npm run build
npm run preview
```

## Features Included
- Responsive Navbar with search, live cart badge, and account dropdown
- Homepage with hero search, categories, featured & popular dishes, and verified reviews
- Menu page with search, category pills, dietary filters, price cap, sorting, and pagination
- Dish detail page with metadata, ingredients, quantity selector, reviews & related items
- Slide-out Cart drawer with free-delivery progress bar, tax/total calculation & clear cart
- Checkout page with pre-filled profile address and `COD` / `Card` / `UPI` options
- Orders history & Live 5-step Order Tracking (auto-polls every 10 seconds) + 1-click reorder
- Login, Registration & Profile editing
- Admin Console (`#/admin`) with KPI cards, 7-day revenue bar chart, status breakdown, order status updater, and menu availability toggle
