# SidStore 🛒

A modern, fully responsive e-commerce website built with **HTML, CSS and vanilla JavaScript** — no frameworks, no build step.

## ✨ Features

- Product grid with 12 products across Electronics, Fashion, Fitness and Home
- Live search, category filters and price/rating sorting
- Product quick-view modal
- Wishlist with ❤️ toggle (saved in `localStorage`)
- Shopping cart drawer with quantity controls (saved in `localStorage`)
- Promo code support — try `SID10` for 10% off
- Free delivery above ₹999, otherwise ₹79
- Checkout form with order confirmation and generated order ID
- Newsletter signup, toast notifications, mobile-friendly layout
- Mobile-first design with a bottom navigation bar and lightweight
  transform/opacity animations (scroll-reveal, floating hero, cart bounce)
  that respect `prefers-reduced-motion`; no animation libraries
- **Admin panel** at `admin.html` — dashboard stats, product add/edit/delete,
  order list (demo login password: `admin123`)

> ⚠️ The admin panel is a front-end demo: the password is visible in the code
> and products/orders are stored in the browser's `localStorage`. For a real
> store, connect a backend such as Firebase or Supabase with proper auth.

## 🚀 Run locally

Just open `index.html` in your browser. Or serve it:

```bash
npx serve .
```

## 📦 Push to GitHub

```bash
git init
git add .
git commit -m "Add SidStore e-commerce website"
git branch -M main
git remote add origin https://github.com/<your-username>/sidstore.git
git push -u origin main
```

## 🌐 Deploy free with GitHub Pages

1. Push the code to GitHub (above).
2. Open your repo → **Settings → Pages**.
3. Under "Build and deployment", choose **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save — your site goes live at `https://<your-username>.github.io/sidstore/`.

## 🗂️ Project structure

```
sidstore-ecommerce/
├── index.html   # Storefront page
├── style.css    # Storefront styling (responsive)
├── products.js  # Default product catalogue (shared)
├── script.js    # Cart, wishlist, checkout logic
├── admin.html   # Admin panel page
├── admin.css    # Admin panel styling
├── admin.js     # Admin dashboard, product & order management
└── README.md
```

## 🔧 Customize

- **Products:** use the admin panel, or edit the `DEFAULT_PRODUCTS` array in `products.js`.
- **Store name / colours:** change the logo text in `index.html` and the CSS variables (`--brand`, `--brand2`) in `style.css`.
- **Promo code:** search for `SID10` in `script.js`.

Made by Siddhesh.
