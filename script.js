// SidStore — e-commerce front-end (HTML + CSS + vanilla JavaScript)

const PRODUCTS = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 2999, mrp: 5999, rating: 4.8, tag: "Bestseller",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
    desc: "40-hour battery, deep bass and crystal-clear calls. Your daily music companion." },
  { id: 2, name: "Minimal Analog Watch", category: "Fashion", price: 1999, mrp: 3999, rating: 4.6, tag: "Trending",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    desc: "Clean dial, genuine leather strap. Goes with literally every outfit." },
  { id: 3, name: "Running Shoes", category: "Fitness", price: 2499, mrp: 4999, rating: 4.7, tag: "50% Off",
    img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    desc: "Lightweight mesh, responsive cushioning — built for your morning runs." },
  { id: 4, name: "Aviator Sunglasses", category: "Fashion", price: 999, mrp: 1999, rating: 4.4, tag: "",
    img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80",
    desc: "UV400 protection with a timeless frame. Summer sorted." },
  { id: 5, name: "Everyday Backpack", category: "Fashion", price: 1499, mrp: 2999, rating: 4.7, tag: "Bestseller",
    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
    desc: "Padded 15.6-inch laptop sleeve, water-resistant fabric, 25L space." },
  { id: 6, name: "Mechanical Keyboard", category: "Electronics", price: 3499, mrp: 6999, rating: 4.9, tag: "New",
    img: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80",
    desc: "Hot-swappable switches, RGB backlight and that satisfying click." },
  { id: 7, name: "Smartphone Pro", category: "Electronics", price: 24999, mrp: 32999, rating: 4.6, tag: "",
    img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80",
    desc: "120Hz display, 108MP camera and all-day battery life." },
  { id: 8, name: "Classic Leather Jacket", category: "Fashion", price: 3999, mrp: 7999, rating: 4.8, tag: "Premium",
    img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
    desc: "Buttery-soft finish with a tailored fit. Instant style upgrade." },
  { id: 9, name: "Home Workout Kit", category: "Fitness", price: 1799, mrp: 3599, rating: 4.5, tag: "",
    img: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=800&q=80",
    desc: "Resistance bands, skipping rope and grip strengtheners in one kit." },
  { id: 10, name: "Steel Water Bottle 1L", category: "Fitness", price: 599, mrp: 1199, rating: 4.6, tag: "50% Off",
    img: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80",
    desc: "Keeps water cold for 24 hours. Gym, office or trek — always ready." },
  { id: 11, name: "Luxury Perfume 100ml", category: "Home", price: 1299, mrp: 2599, rating: 4.7, tag: "Trending",
    img: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
    desc: "Long-lasting woody fragrance that gets compliments all day." },
  { id: 12, name: "Comfort Lounge Chair", category: "Home", price: 8999, mrp: 14999, rating: 4.8, tag: "Premium",
    img: "https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=800&q=80",
    desc: "Ergonomic support with premium fabric. Your new favourite corner." },
];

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
  $("productGrid").innerHTML = list.map((p) => `
    <article class="card">
      <div class="card-img" onclick="quickView(${p.id})">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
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
    : `<p class="empty">Your cart is empty 🛒<br />Add something you love!</p>`;

  const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const discount = promoApplied ? Math.round(subtotal * 0.10) : 0;
  $("subTotal").textContent = inr(subtotal);
  $("deliveryFee").textContent = delivery === 0 ? "FREE" : inr(delivery);
  $("discount").textContent = "−" + inr(discount);
  $("grandTotal").textContent = inr(subtotal + delivery - discount);
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  save(); renderCart();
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
      <input required placeholder="Full name" autocomplete="name" />
      <input required type="tel" pattern="[0-9+ ]{10,15}" placeholder="Phone number" autocomplete="tel" />
      <textarea required rows="3" placeholder="Delivery address"></textarea>
      <select required>
        <option value="">Payment method</option>
        <option>UPI</option><option>Credit / Debit Card</option><option>Cash on Delivery</option>
      </select>
      <button class="btn primary full" type="submit">Place Order ✅</button>
    </form>`);
  $("checkoutForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const orderId = "SID" + Math.floor(100000 + Math.random() * 900000);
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

// First render
renderProducts();
renderCart();
