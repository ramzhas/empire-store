const SUPABASE_URL = "ВСТАВЬ_PROJECT_URL";
const SUPABASE_KEY = "ВСТАВЬ_PUBLISHABLE_KEY";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
const BOT = "TheEmpireShopBot";
const STORAGE = "empire_products";
const CART_STORAGE = "empire_cart";

const defaults = [
  {
    id: 1,
    name: "Oversize Hoodie",
    category: "Одежда",
    price: 4500,
    wholesalePrice: 0,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=700",
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]
  },
  {
    id: 2,
    name: "Streetwear T-Shirt",
    category: "Одежда",
    price: 2200,
    wholesalePrice: 0,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700",
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]
  },
  {
    id: 3,
    name: "Premium Sneakers",
    category: "Обувь",
    price: 6900,
    wholesalePrice: 0,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
    sizes: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45", "46"]
  },
  {
    id: 4,
    name: "Urban Jacket",
    category: "Одежда",
    price: 7900,
    wholesalePrice: 0,
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700",
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"]
  }
];

function getProducts() {
  try {
    const saved = localStorage.getItem(STORAGE);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error(e);
  }

  localStorage.setItem(STORAGE, JSON.stringify(defaults));
  return defaults;
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_STORAGE)) || [];
  } catch {
    return [];
  }
}

let products = getProducts();
let cart = getCart();
let category = "Все";

const money = value =>
  new Intl.NumberFormat("ru-RU").format(value) + " ₽";

const safe = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

function saveCart() {
  localStorage.setItem(CART_STORAGE, JSON.stringify(cart));
  renderCart();
}

function renderProducts() {
  products = getProducts();

  const search = document.getElementById("search").value
    .trim().toLowerCase();

  const filtered = products.filter(product => {
    const matchesCategory =
      category === "Все" || product.category === category;

    const matchesSearch =
      product.name.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  const container = document.getElementById("products");

  if (!filtered.length) {
    container.innerHTML = "<p>Товары не найдены.</p>";
    return;
  }

  container.innerHTML = filtered.map(product => {
    const sizes = product.sizes || [];

    return `
      <article class="product">
        <img src="${safe(product.image)}"
          alt="${safe(product.name)}"
          loading="lazy"
          onerror="this.style.opacity='.2'">

        <div class="product-info">
          <p class="product-category">
            ${safe(product.category)}
          </p>
          <h3>${safe(product.name)}</h3>
          <div class="price">${money(product.price)}</div>

          <select id="size-${Number(product.id)}">
            ${sizes.map(size =>
              `<option value="${safe(size)}">
                Размер ${safe(size)}
              </option>`
            ).join("")}
          </select>

          <button class="add-button"
            onclick="addToCart(${Number(product.id)})">
            ДОБАВИТЬ В КОРЗИНУ
          </button>
        </div>
      </article>
    `;
  }).join("");
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const select = document.getElementById("size-" + id);
  const size = select.value;

  const existing = cart.find(item =>
    item.id === id && item.size === size
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      wholesalePrice: Number(product.wholesalePrice || 0),
      size,
      quantity: 1
    });
  }

  saveCart();
  alert("Товар добавлен в корзину!");
}

function changeQuantity(index, amount) {
  cart[index].quantity += amount;

  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  saveCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
}

function renderCart() {
  const container = document.getElementById("cart-items");
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);

  document.getElementById("cart-count").textContent = count;

  const wholesale = count >= 3;

  const total = cart.reduce((sum, item) => {
    const price = wholesale && item.wholesalePrice > 0
      ? item.wholesalePrice
      : item.price;

    return sum + price * item.quantity;
  }, 0);

  document.getElementById("cart-total").textContent = money(total);

  document.getElementById("wholesale-note").textContent =
    wholesale
      ? "Оптовый порог достигнут. Применены заданные оптовые цены."
      : `До оптового порога осталось: ${Math.max(0, 3 - count)} шт.`;

  if (!cart.length) {
    container.innerHTML =
      '<p class="muted">Твоя корзина пока пуста.</p>';
    return;
  }

  container.innerHTML = cart.map((item, index) => `
    <div class="cart-row">
      <div>
        <strong>${safe(item.name)}</strong>
        <p class="muted">Размер: ${safe(item.size)}</p>
        <p>${money(item.price)} × ${item.quantity}</p>
      </div>

      <div>
        <button onclick="changeQuantity(${index},-1)">−</button>
        ${item.quantity}
        <button onclick="changeQuantity(${index},1)">+</button>
        <button onclick="removeItem(${index})">Удалить</button>
      </div>
    </div>
  `).join("");
}

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    category = button.dataset.category;

    document.querySelectorAll(".filter").forEach(item =>
      item.classList.remove("active")
    );

    button.classList.add("active");
    renderProducts();
  });
});

document.getElementById("search").addEventListener(
  "input", renderProducts
);

document.getElementById("cart-toggle").addEventListener(
  "click", () => {
    document.getElementById("cart").scrollIntoView({
      behavior: "smooth"
    });
  }
);

document.getElementById("checkout").addEventListener(
  "click", async () => {
    if (!cart.length) {
      alert("Сначала добавь товары в корзину.");
      return;
    }

    const count = cart.reduce(
      (sum, item) => sum + item.quantity, 0
    );

    const wholesale = count >= 3;

    const total = cart.reduce((sum, item) => {
      const price = wholesale && item.wholesalePrice > 0
        ? item.wholesalePrice
        : item.price;

      return sum + price * item.quantity;
    }, 0);

    const message = [
      "Здравствуйте! Хочу оформить заказ EMPIRE.",
      "",
      ...cart.map(item =>
        `${item.name}, размер ${item.size}, количество: ${item.quantity}`
      ),
      "",
      `Всего единиц: ${count}`,
      `Итого: ${money(total)}`,
      "Доставка: Россия"
    ].join("\n");

    try {
      await navigator.clipboard.writeText(message);
      alert("Состав заказа скопирован. Отправь его менеджеру в Telegram.");
    } catch {
      prompt("Скопируй состав заказа:", message);
    }

    window.open("https://t.me/" + BOT, "_blank");
  }
);

renderProducts();
renderCart();
