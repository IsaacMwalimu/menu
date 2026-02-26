// Simple front-end menu + cart (no backend, no payments)

const MENU = [
  { id: "burger", name: "Classic Burger", price: 450, emoji: "🍔", desc: "Beef, lettuce, tomato, sauce." },
  { id: "wrap", name: "Chicken Wrap", price: 380, emoji: "🌯", desc: "Grilled chicken + veggies." },
  { id: "fries", name: "Crispy Fries", price: 180, emoji: "🍟", desc: "Golden fries with salt." },
  { id: "pizza", name: "Pizza Slice", price: 300, emoji: "🍕", desc: "Cheesy slice with pepperoni." },
  { id: "nyama", name: "Nyama Choma", price: 850, emoji: "🥩", desc: "Grilled meat + kachumbari." },
  { id: "salad", name: "Garden Salad", price: 320, emoji: "🥗", desc: "Fresh greens + vinaigrette." },
];

const els = {
  menuGrid: document.getElementById("menuGrid"),
  searchInput: document.getElementById("searchInput"),

  openCartBtn: document.getElementById("openCartBtn"),
  cartCount: document.getElementById("cartCount"),

  cartModal: document.getElementById("cartModal"),
  closeCartBtn: document.getElementById("closeCartBtn"),
  closeCartBackdrop: document.getElementById("closeCartBackdrop"),

  cartEmpty: document.getElementById("cartEmpty"),
  cartList: document.getElementById("cartList"),
  cartTotal: document.getElementById("cartTotal"),

  clearCartBtn: document.getElementById("clearCartBtn"),
  placeOrderBtn: document.getElementById("placeOrderBtn"),
  orderMsg: document.getElementById("orderMsg"),
};

// cart: { [id]: qty }
let cart = loadCart();

renderMenu();
renderCartUI();
wireEvents();

function wireEvents() {
  els.searchInput.addEventListener("input", renderMenu);

  els.openCartBtn.addEventListener("click", () => openModal(true));
  els.closeCartBtn.addEventListener("click", () => openModal(false));
  els.closeCartBackdrop.addEventListener("click", () => openModal(false));

  els.clearCartBtn.addEventListener("click", () => {
    cart = {};
    saveCart();
    renderCartUI();
    els.orderMsg.hidden = true;
  });

  els.placeOrderBtn.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) return;
    els.orderMsg.hidden = false;
    // Demo: clear cart after "placing order"
    cart = {};
    saveCart();
    renderCartUI();
  });

  // ESC to close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") openModal(false);
  });
}

function renderMenu() {
  const q = (els.searchInput.value || "").trim().toLowerCase();
  const items = MENU.filter((m) => !q || m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q));

  els.menuGrid.innerHTML = items
    .map(
      (m) => `
      <article class="card">
        <div class="cardTop" aria-hidden="true">${m.emoji}</div>
        <div class="cardBody">
          <div class="cardTitle">
            <h3>${escapeHtml(m.name)}</h3>
            <div class="price">${money(m.price)}</div>
          </div>
          <p class="desc">${escapeHtml(m.desc)}</p>
          <button class="btn btn--primary" type="button" data-add="${m.id}">Add to Cart</button>
        </div>
      </article>
    `
    )
    .join("");

  els.menuGrid.querySelectorAll("[data-add]").forEach((btn) => {
    btn.addEventListener("click", () => addToCart(btn.getAttribute("data-add")));
  });
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCartUI();
}

function incQty(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCartUI();
}

function decQty(id) {
  if (!cart[id]) return;
  cart[id] -= 1;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCartUI();
}

function removeItem(id) {
  delete cart[id];
  saveCart();
  renderCartUI();
}

function renderCartUI() {
  const entries = Object.entries(cart);
  const totalItems = entries.reduce((sum, [, qty]) => sum + qty, 0);

  els.cartCount.textContent = String(totalItems);

  if (entries.length === 0) {
    els.cartEmpty.style.display = "block";
    els.cartList.style.display = "none";
    els.cartTotal.textContent = money(0);
    els.placeOrderBtn.disabled = true;
    return;
  }

  els.cartEmpty.style.display = "none";
  els.cartList.style.display = "grid";
  els.placeOrderBtn.disabled = false;

  let total = 0;

  els.cartList.innerHTML = entries
    .map(([id, qty]) => {
      const item = MENU.find((m) => m.id === id);
      if (!item) return "";
      const line = item.price * qty;
      total += line;

      return `
        <div class="cartItem">
          <div class="cartEmoji" aria-hidden="true">${item.emoji}</div>
          <div>
            <div class="cartName">${escapeHtml(item.name)}</div>
            <div class="cartMeta">${money(item.price)} each</div>
          </div>
          <div style="display:grid; gap:8px; justify-items:end;">
            <div class="qty">
              <button type="button" data-dec="${id}">−</button>
              <strong>${qty}</strong>
              <button type="button" data-inc="${id}">+</button>
            </div>
            <strong>${money(line)}</strong>
            <button class="btn" type="button" data-remove="${id}">Remove</button>
          </div>
        </div>
      `;
    })
    .join("");

  els.cartTotal.textContent = money(total);

  // wire cart buttons
  els.cartList.querySelectorAll("[data-inc]").forEach((b) => b.addEventListener("click", () => incQty(b.dataset.inc)));
  els.cartList.querySelectorAll("[data-dec]").forEach((b) => b.addEventListener("click", () => decQty(b.dataset.dec)));
  els.cartList
    .querySelectorAll("[data-remove]")
    .forEach((b) => b.addEventListener("click", () => removeItem(b.dataset.remove)));
}

function openModal(open) {
  els.cartModal.classList.toggle("open", open);
  els.cartModal.setAttribute("aria-hidden", open ? "false" : "true");
}

function money(n) {
  return `KSh ${Number(n || 0).toLocaleString("en-KE")}`;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function saveCart() {
  try {
    localStorage.setItem("simple_cart", JSON.stringify(cart));
  } catch {}
}

function loadCart() {
  try {
    const raw = localStorage.getItem("simple_cart");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}