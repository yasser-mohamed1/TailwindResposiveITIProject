const jsonProducts = `[
    {"id":1, "name":"سماعة رأس لاسلكية", "price":2500, "category":"electronics", "img":"images/headphone.jpg"},
    {"id":2, "name":"ساعة ذكية برو", "price":4500, "category":"watches", "img":"images/whitewatch.jpg"},
    {"id":3, "name":"حذاء رياضي مريح", "price":1990, "category":"shoes", "img":"images/shoes.jpg"},
    {"id":4, "name":"كاميرا احترافية", "price":32000, "category":"electronics", "img":"images/canyoncamera.jpg"},
    {"id":5, "name":"نظارة شمسية كلاسيك", "price":1200, "category":"fashion", "img":"images/sunglasses.jpg"},
    {"id":6, "name":"تيشيرت قطني", "price":850, "category":"fashion", "img":"images/cottont-shirt.jpg"},
    {"id":7, "name":"ساعة كلاسيكية", "price":8000, "category":"watches", "img":"images/classicwatch.jpg"},
    {"id":8, "name":"لابتوب للأعمال", "price":45000, "category":"electronics", "img":"images/laptop.jpg"}
]`;

let products = JSON.parse(jsonProducts);
let cart = JSON.parse(localStorage.getItem("myStoreCart")) || [];

window.onload = function () {
  updateCartCount();

  if (document.getElementById("featured-products")) {
    renderFeatured();
  }

  if (document.getElementById("products-grid")) {
    const urlParams = new URLSearchParams(window.location.search);
    const cat = urlParams.get("cat") || "all";
    filterProducts(cat);
    setupSearch();
  }

  if (document.getElementById("cart-items")) {
    renderCart();
  }
};

function setupSearch() {
  const input = document.getElementById("search-input");
  if (!input) return;

  input.addEventListener("input", (e) => {
    const term = e.target.value.toLowerCase();
    const filtered = products.filter((p) =>
      p.name.toLowerCase().includes(term)
    );
    renderProducts(filtered);
  });
}

function renderProducts(list) {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  if (list.length === 0) {
    grid.innerHTML =
      '<div class="col-span-full text-center p-8 text-gray-500 font-bold">لا توجد منتجات مطابقة لبحثك</div>';
    return;
  }

  grid.innerHTML = list
    .map(
      (p) => `
        <div class="bg-white rounded-xl shadow border border-gray-200 p-4 relative transition hover:-translate-y-1 hover:shadow-lg group">
            <div class="h-48 bg-gray-100 rounded-lg mb-4 overflow-hidden">
                <img src="${p.img}" class="w-full h-full object-cover transition duration-500 group-hover:scale-105">
            </div>
            <span class="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs">${p.category}</span>
            <h3 class="font-bold text-lg mb-1">${p.name}</h3>
            <div class="flex justify-between items-center mt-3">
                <span class="text-primary font-bold text-xl">${p.price} ج.م</span>
                <button onclick="addToCart(${p.id})" class="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        </div>
    `
    )
    .join("");
}

function renderFeatured() {
  const featured = products.slice(0, 4);
  const container = document.getElementById("featured-products");
  if (!container) return;
  container.innerHTML = featured
    .map(
      (p) => `
        <a href="products.html" class="block bg-white rounded-xl shadow border border-gray-200 p-4 relative transition hover:-translate-y-1 hover:shadow-lg group">
            <div class="h-40 bg-gray-100 rounded-lg mb-4 overflow-hidden">
                <img src="${p.img}" class="w-full h-full object-cover transition duration-500 group-hover:scale-105">
            </div>
            <h4 class="font-bold">${p.name}</h4>
            <p class="text-primary font-bold text-lg">${p.price} ج.م</p>
        </a>
    `
    )
    .join("");
}

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  showToast("تمت الإضافة للسلة");
}

function saveCart() {
  localStorage.setItem("myStoreCart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const countEl = document.getElementById("cart-count");
  if (countEl)
    countEl.innerText = cart.reduce((acc, item) => acc + item.qty, 0);
}

function renderCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML =
      '<div class="text-center p-10 text-gray-500">السلة فارغة حالياً</div>';
    document.getElementById("cart-total").innerText = "0 ج.م";
    return;
  }

  let total = 0;
  container.innerHTML = cart
    .map((item) => {
      total += item.price * item.qty;
      return `
        <div class="flex items-center justify-between border-b border-gray-200 py-4 last:border-b-0">
            <div class="flex items-center gap-4">
                <img src="${item.img}" class="w-16 h-16 object-cover rounded">
                <div>
                    <h4 class="font-bold">${item.name}</h4>
                    <p class="text-sm text-gray-500">${item.price} ج.م</p>
                </div>
            </div>
            <div class="flex items-center gap-4">
                <div class="flex items-center border border-gray-200 rounded">
                    <button onclick="updateQty(${item.id}, -1)" class="px-2 py-1 hover:bg-gray-100">-</button>
                    <span class="px-2">${item.qty}</span>
                    <button onclick="updateQty(${item.id}, 1)" class="px-2 py-1 hover:bg-gray-100">+</button>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 hover:text-red-700"><i class="fas fa-trash"></i></button>
            </div>
        </div>`;
    })
    .join("");
  document.getElementById("cart-total").innerText = total + " ج.م";
}

function updateQty(id, change) {
  const item = cart.find((x) => x.id === id);
  if (item) {
    item.qty += change;
    if (item.qty <= 0) cart = cart.filter((x) => x.id !== id);
    saveCart();
    renderCart();
  }
}

function removeFromCart(id) {
  cart = cart.filter((x) => x.id !== id);
  saveCart();
  renderCart();
}

function filterProducts(cat) {
  const input = document.getElementById("search-input");
  if (input) input.value = "";

  document.querySelectorAll(".filter-btn").forEach((b) => {
    b.classList.remove("bg-primary", "text-white", "hover:bg-primary-dark");
    b.classList.add("bg-gray-200", "text-gray-800", "hover:bg-gray-300");

    if (b.dataset.cat === cat) {
      b.classList.remove("bg-gray-200", "text-gray-800", "hover:bg-gray-300");
      b.classList.add("bg-primary", "text-white", "hover:bg-primary-dark");
    }
  });

  if (cat === "all") renderProducts(products);
  else renderProducts(products.filter((p) => p.category === cat));

  if (window.location.pathname.includes("products.html")) {
    const url = new URL(window.location);
    url.searchParams.set("cat", cat);
    window.history.pushState({}, "", url);
  }
}

function checkout() {
  if (cart.length === 0) return alert("السلة فارغة!");
  alert("شكراً لتسوقك! سيتم التواصل معك قريباً.");
  cart = [];
  saveCart();
  window.location.href = "index.html";
}

function showToast(msg) {
  const toast = document.createElement("div");
  toast.className =
    "fixed bottom-4 left-4 bg-gray-800 text-white px-6 py-3 rounded shadow-lg z-50 animate-[fadeIn_0.5s_ease-in-out]";
  toast.innerText = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
