// SidStore demo admin panel.
// NOTE: This is a front-end demo. The password below is visible in the code
// and data lives in localStorage, so do not use it for a real store without
// a backend (Firebase / Supabase) and proper authentication.
const ADMIN_PASSWORD = "admin123";

const $ = (id) => document.getElementById(id);
const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function loadProducts() {
  try {
    const saved = JSON.parse(localStorage.getItem("sidstore-products") || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch (e) { /* fall through */ }
  return structuredClone(DEFAULT_PRODUCTS);
}
function loadOrders() {
  try { return JSON.parse(localStorage.getItem("sidstore-orders") || "[]"); }
  catch (e) { return []; }
}

let products = loadProducts();

function saveProducts() {
  localStorage.setItem("sidstore-products", JSON.stringify(products));
}

let toastTimer;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

function render() {
  const orders = loadOrders();
  const sales = orders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  $("statProducts").textContent = products.length;
  $("statOrders").textContent = orders.length;
  $("statSales").textContent = inr(sales);
  $("statAvg").textContent = inr(orders.length ? Math.round(sales / orders.length) : 0);

  $("productRows").innerHTML = products.map((p) => `
    <tr>
      <td><img src="${esc(p.img)}" alt="" /><strong>${esc(p.name)}</strong></td>
      <td>${esc(p.category)}</td>
      <td>${inr(p.price)}</td>
      <td>${inr(p.mrp)}</td>
      <td>★ ${esc(p.rating)}</td>
      <td>
        <button class="btn ghost small" onclick="editProduct(${p.id})">Edit</button>
        <button class="btn danger small" onclick="deleteProduct(${p.id})">Delete</button>
      </td>
    </tr>`).join("");

  $("ordersEmpty").hidden = orders.length > 0;
  $("orderRows").innerHTML = orders.map((o) => `
    <tr>
      <td><strong>${esc(o.id)}</strong></td>
      <td>${new Date(o.date).toLocaleString("en-IN")}</td>
      <td>${esc(o.name)}<br /><small>${esc(o.phone)}</small></td>
      <td>${(o.items || []).map((i) => `${esc(i.name)} × ${i.qty}`).join("<br />")}</td>
      <td>${esc(o.payment)}</td>
      <td><strong>${inr(o.total)}</strong></td>
    </tr>`).join("");
}

function resetForm() {
  $("productForm").reset();
  $("fId").value = "";
  $("fRating").value = "4.5";
  $("formTitle").textContent = "Add Product";
  $("saveBtn").textContent = "Add Product ➕";
  $("cancelEditBtn").hidden = true;
}

function editProduct(id) {
  const p = products.find((item) => item.id === id);
  if (!p) return;
  $("fId").value = p.id;
  $("fName").value = p.name;
  $("fCategory").value = p.category;
  $("fPrice").value = p.price;
  $("fMrp").value = p.mrp;
  $("fRating").value = p.rating;
  $("fTag").value = p.tag || "";
  $("fImg").value = p.img;
  $("fDesc").value = p.desc || "";
  $("formTitle").textContent = "Edit Product";
  $("saveBtn").textContent = "Save Changes ✅";
  $("cancelEditBtn").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(id) {
  const p = products.find((item) => item.id === id);
  if (!confirm(`Delete "${p ? p.name : "this product"}"?`)) return;
  products = products.filter((item) => item.id !== id);
  saveProducts(); render();
  toast("Product deleted 🗑️");
}

$("productForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = {
    name: $("fName").value.trim(),
    category: $("fCategory").value,
    price: Number($("fPrice").value),
    mrp: Number($("fMrp").value),
    rating: Math.min(5, Math.max(0, Number($("fRating").value) || 0)),
    tag: $("fTag").value.trim(),
    img: $("fImg").value.trim(),
    desc: $("fDesc").value.trim(),
  };
  const id = Number($("fId").value);
  if (id) {
    products = products.map((p) => (p.id === id ? { ...p, ...data } : p));
    toast("Product updated ✅");
  } else {
    products.unshift({ id: Date.now(), ...data });
    toast("Product added 🎉");
  }
  saveProducts(); resetForm(); render();
});

$("cancelEditBtn").addEventListener("click", resetForm);
$("resetProductsBtn").addEventListener("click", () => {
  if (!confirm("Reset all products to the default catalogue?")) return;
  products = structuredClone(DEFAULT_PRODUCTS);
  saveProducts(); resetForm(); render();
  toast("Products reset to default ↩️");
});
$("clearOrdersBtn").addEventListener("click", () => {
  if (!confirm("Clear all saved orders?")) return;
  localStorage.removeItem("sidstore-orders");
  render();
  toast("Orders cleared 🧾");
});

// Demo login (session only)
function showDashboard() {
  $("loginWrap").hidden = true;
  $("dashboard").hidden = false;
  render();
}
$("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  if ($("adminPassword").value === ADMIN_PASSWORD) {
    sessionStorage.setItem("sidstore-admin", "1");
    showDashboard();
  } else {
    $("loginError").hidden = false;
  }
});
$("logoutBtn").addEventListener("click", () => {
  sessionStorage.removeItem("sidstore-admin");
  location.reload();
});
if (sessionStorage.getItem("sidstore-admin") === "1") showDashboard();
