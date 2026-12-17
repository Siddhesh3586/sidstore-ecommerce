// SidStore — e-commerce front-end (HTML + CSS + vanilla JavaScript)


// Products edited in the admin panel are stored in localStorage;
// first-time visitors get the default catalogue above.
function loadProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem("sidstore-products") || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (e) { /* fall through to defaults */ }
  return DEFAULT_PRODUCTS;
}
const PRODUCTS = loadProducts();

const inr = (n) => "₹" + n.toLocaleString("en-IN");
const $ = (id) => document.getElementById(id);

let cart = JSON.parse(localStorage.getItem("sidstore-cart") || "{}");
let wishlist = new Set(JSON.parse(localStorage.getItem("sidstore-wishlist") || "[]"));
let activeCategory = "All";
let promoApplied = false;

function save() {
  localStorage.setItem("sidstore-cart", JSON.stringify(cart));
  localStorage.setItem("sidstore-wishlist", JSON.stringify([...wishlist]));
}

let toastTimer;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function visibleProducts() {
  const query = $("searchInput").value.trim().toLowerCase();
  let list = PRODUCTS.filter((p) =>
    (activeCategory === "All" || p.category === activeCategory) &&
    (p.name.toLowerCase().includes(query) || p.category.toLowerCase().includes(query))
  );
  const sort = $("sortSelect").value;
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  return list;
}

function renderProducts() {
  const list = visibleProducts();
  $("emptyState").hidden = list.length > 0;
  $("productGrid").innerHTML = list.map((p, i) => `
    <article class="card reveal" style="--d:${(i % 8) * 60}ms">
      <div class="card-img" onclick="quickView(${p.id})">
        <img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async" />
        ${p.tag ? `<span class="badge">${p.tag}</span>` : ""}
        <button class="wish ${wishlist.has(p.id) ? "active" : ""}"
          onclick="event.stopPropagation(); toggleWish(${p.id})" aria-label="Add to wishlist">
          ${wishlist.has(p.id) ? "❤️" : "🤍"}
        </button>
      </div>
      <div class="card-body">
        <small>${p.category}</small>
        <h3>${p.name}</h3>
        <p class="rating">★★★★★ ${p.rating}</p>
        <div class="price-row">
          <span class="price">${inr(p.price)}</span>
          <span class="mrp">${inr(p.mrp)}</span>
          <span class="off">${Math.round((1 - p.price / p.mrp) * 100)}% off</span>
        </div>
        <button class="add-btn" onclick="addToCart(${p.id})">Add to Cart 🛒</button>
      </div>
    </article>`).join("");
  observeReveals();
}

// Lightweight scroll-reveal: one IntersectionObserver, transform/opacity only.
const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 })
  : null;

function observeReveals() {
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => {
    if (revealObserver) revealObserver.observe(el);
    else el.classList.add("in");
  });
}

function cartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => ({ product: PRODUCTS.find((p) => p.id === Number(id)), qty }))
    .filter((e) => e.product && e.qty > 0);
}

function renderCart() {
  const entries = cartEntries();
  const count = entries.reduce((sum, e) => sum + e.qty, 0);
  $("cartCount").textContent = count;
  $("wishlistCount").textContent = wishlist.size;
  if ($("navCartCount")) $("navCartCount").textContent = count;
  if ($("navWishCount")) $("navWishCount").textContent = wishlist.size;

  $("cartItems").innerHTML = entries.length ? entries.map(({ product: p, qty }) => `
    <div class="cart-item">
      <img src="${p.img}" alt="${p.name}" />
      <div>
        <strong>${p.name}</strong>
        <p>${inr(p.price)} × ${qty} = <strong>${inr(p.price * qty)}</strong></p>
        <span class="qty">
          <button onclick="changeQty(${p.id}, -1)">−</button>${qty}
          <button onclick="changeQty(${p.id}, 1)">+</button>
        </span>
      </div>
      <button class="remove" onclick="removeItem(${p.id})">Remove</button>
    </div>`).join("")
    : `<div class="empty"><span class="empty-icon">🛒</span>Your cart is empty<small>Add something you love!</small></div>`;

  const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const discount = promoApplied ? Math.round(subtotal * 0.10) : 0;
  $("subTotal").textContent = inr(subtotal);
  $("deliveryFee").textContent = delivery === 0 ? "FREE" : inr(delivery);
  $("discount").textContent = "−" + inr(discount);
  $("grandTotal").textContent = inr(subtotal + delivery - discount);

  // Free-delivery progress (visual only — totals above are unchanged)
  const shipFill = $("shipBarFill"), shipMsg = $("shipMsg"), shipBar = $("shipBar");
  if (shipFill && shipMsg) {
    shipFill.style.width = Math.min(100, (subtotal / 999) * 100) + "%";
    shipMsg.textContent = subtotal >= 999
      ? "🎉 Free delivery unlocked!"
      : subtotal > 0
        ? `Add ${inr(999 - subtotal)} more for FREE delivery`
        : "Free delivery on orders above ₹999";
    if (shipBar) shipBar.setAttribute("aria-valuenow", Math.min(subtotal, 999));
  }
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  save(); renderCart();
  const btn = $("cartBtn");
  btn.classList.remove("bounce");
  void btn.offsetWidth; // restart the animation
  btn.classList.add("bounce");
  toast("Added to cart 🛒");
}

function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  save(); renderCart();
}

function removeItem(id) {
  delete cart[id];
  save(); renderCart();
}

function toggleWish(id) {
  wishlist.has(id) ? wishlist.delete(id) : wishlist.add(id);
  save(); renderProducts(); renderCart();
  toast(wishlist.has(id) ? "Saved to wishlist ❤️" : "Removed from wishlist");
}

function openCart(open) {
  $("cartDrawer").classList.toggle("open", open);
  $("overlay").hidden = !open;
}

function openModal(html) {
  $("modalContent").innerHTML = html;
  $("modal").hidden = false;
}
function closeModal() { $("modal").hidden = true; }

function quickView(id) {
  const p = PRODUCTS.find((item) => item.id === id);
  openModal(`
    <div class="quick">
      <img src="${p.img}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p class="rating">★★★★★ ${p.rating} · ${p.category}</p>
      <p style="margin:12px 0">${p.desc}</p>
      <div class="price-row">
        <span class="price">${inr(p.price)}</span>
        <span class="mrp">${inr(p.mrp)}</span>
        <span class="off">${Math.round((1 - p.price / p.mrp) * 100)}% off</span>
      </div>
      <button class="btn primary full" onclick="addToCart(${p.id}); closeModal(); openCart(true)">
        Add to Cart 🛒
      </button>
    </div>`);
}

function checkout() {
  if (!cartEntries().length) return toast("Cart is empty — add a product first 🛒");
  openCart(false);
  openModal(`
    <h3 style="font-size:28px">Checkout</h3>
    <p style="color:var(--muted);margin-top:6px">Total payable: <strong>${$("grandTotal").textContent}</strong></p>
    <form class="checkout-form" id="checkoutForm">
      <input required id="coName" placeholder="Full name" autocomplete="name" />
      <input required id="coPhone" type="tel" pattern="[0-9+ ]{10,15}" placeholder="Phone number" autocomplete="tel" />
      <textarea required id="coAddress" rows="3" placeholder="Delivery address"></textarea>
      <select required id="coPayment">
        <option value="">Payment method</option>
        <option>UPI</option><option>Credit / Debit Card</option><option>Cash on Delivery</option>
      </select>
      <button class="btn primary full" type="submit">Place Order ✅</button>
    </form>`);
  $("checkoutForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const orderId = "SID" + Math.floor(100000 + Math.random() * 900000);
    // Save the order so it shows up in the admin panel (same browser).
    const orders = JSON.parse(localStorage.getItem("sidstore-orders") || "[]");
    orders.unshift({
      id: orderId,
      date: new Date().toISOString(),
      name: $("coName").value.trim(),
      phone: $("coPhone").value.trim(),
      address: $("coAddress").value.trim(),
      payment: $("coPayment").value,
      total: Number($("grandTotal").textContent.replace(/[^0-9]/g, "")),
      items: cartEntries().map(({ product, qty }) => ({ name: product.name, price: product.price, qty })),
    });
    localStorage.setItem("sidstore-orders", JSON.stringify(orders));
    cart = {}; promoApplied = false; $("promoInput").value = "";
    save(); renderCart();
    openModal(`
      <div class="success">
        <span>🎉</span>
        <h3>Order placed!</h3>
        <p>Order ID: <strong>${orderId}</strong><br />Delivery expected in 2–4 days.</p>
        <button class="btn primary" style="margin-top:22px" onclick="closeModal()">Continue Shopping</button>
      </div>`);
  });
}

// Events
$("categoryBar").addEventListener("click", (event) => {
  const btn = event.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll(".chip").forEach((chip) => chip.classList.remove("active"));
  btn.classList.add("active");
  activeCategory = btn.dataset.category;
  renderProducts();
});
$("searchInput").addEventListener("input", renderProducts);
$("searchBtn").addEventListener("click", () =>
  document.getElementById("products").scrollIntoView({ behavior: "smooth" }));
$("sortSelect").addEventListener("change", renderProducts);
$("cartBtn").addEventListener("click", () => openCart(true));
$("closeCart").addEventListener("click", () => openCart(false));
$("overlay").addEventListener("click", () => openCart(false));
$("checkoutBtn").addEventListener("click", checkout);
$("closeModal").addEventListener("click", closeModal);
$("modal").addEventListener("click", (event) => { if (event.target.id === "modal") closeModal(); });
$("wishlistBtn").addEventListener("click", () =>
  toast(wishlist.size ? `You have ${wishlist.size} item(s) in your wishlist ❤️` : "Wishlist is empty — tap 🤍 on a product"));
$("promoBtn").addEventListener("click", () => {
  promoApplied = $("promoInput").value.trim().toUpperCase() === "SID10";
  renderCart();
  toast(promoApplied ? "SID10 applied — 10% off 🎉" : "Invalid promo code");
});
$("newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.target.reset();
  toast("Subscribed! Offers coming your way 📩");
});

// Mobile bottom navigation
$("navHome").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("navShop").addEventListener("click", () =>
  document.getElementById("products").scrollIntoView({ behavior: "smooth" }));
$("navWish").addEventListener("click", () => $("wishlistBtn").click());
$("navCart").addEventListener("click", () => openCart(true));

// Hero stats count-up (transform-free, respects reduced motion)
function countUpStats() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = target.toFixed(decimals) + suffix; return; }
    const start = performance.now(), duration = 1300;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// First render
renderProducts();
renderCart();
countUpStats();
