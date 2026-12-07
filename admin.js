
const KEY = "empire_products";

const initialProducts = [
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

function loadProducts() {
  try {
    const saved = localStorage.getItem(KEY);

    if (saved) return JSON.parse(saved);
  } catch (error) {
    console.error(error);
  }

  localStorage.setItem(KEY, JSON.stringify(initialProducts));
  return initialProducts;
}

let products = loadProducts();

const form = document.getElementById("product-form");

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function saveProducts() {
  localStorage.setItem(KEY, JSON.stringify(products));
  render();
}

function render() {
  const container = document.getElementById("admin-products");

  if (!products.length) {
    container.innerHTML = "<p>Товаров пока нет.</p>";
    return;
  }

  container.innerHTML = products.map(product => `
    <div class="cart-row">
      <div>
        <strong>${escapeHTML(product.name)}</strong>
        <p class="muted">${escapeHTML(product.category)}</p>
        <p>${Number(product.price)} ₽</p>
        <p class="muted">
          Опт: ${Number(product.wholesalePrice || 0) || "не задан"}
        </p>
      </div>

      <div>
        <button onclick="editProduct(${Number(product.id)})">
          Изменить
        </button>
        <button onclick="deleteProduct(${Number(product.id)})">
          Удалить
        </button>
      </div>
    </div>
  `).join("");
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const id = document.getElementById("product-id").value;

  const product = {
    id: id ? Number(id) : Date.now(),
    name: document.getElementById("name").value.trim(),
    category: document.getElementById("category").value,
    price: Number(document.getElementById("price").value),
    wholesalePrice: Number(
      document.getElementById("wholesale-price").value || 0
    ),
    image: document.getElementById("image").value.trim(),
    sizes: document.getElementById("sizes").value
      .split(",")
      .map(size => size.trim())
      .filter(Boolean)
  };

  if (
    !product.name ||
    !Number.isFinite(product.price) ||
    product.price < 0 ||
    !product.sizes.length
  ) {
    alert("Проверь название, цену и размеры.");
    return;
  }

  if (
    !Number.isFinite(product.wholesalePrice) ||
    product.wholesalePrice < 0 ||
    (product.wholesalePrice > 0 &&
      product.wholesalePrice > product.price)
  ) {
    alert("Проверь оптовую цену.");
    return;
  }

  if (id) {
    products = products.map(item =>
      item.id === Number(id) ? product : item
    );
  } else {
    products.push(product);
  }

  saveProducts();
  form.reset();
  document.getElementById("product-id").value = "";
  alert("Товар сохранён.");
});

function editProduct(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;

  document.getElementById("product-id").value = product.id;
  document.getElementById("name").value = product.name;
  document.getElementById("category").value = product.category;
  document.getElementById("price").value = product.price;
  document.getElementById("wholesale-price").value =
    product.wholesalePrice || "";
  document.getElementById("image").value = product.image;
  document.getElementById("sizes").value =
    product.sizes.join(", ");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteProduct(id) {
  if (!confirm("Удалить этот товар?")) return;

  products = products.filter(item => item.id !== id);
  saveProducts();
}

document.getElementById("reset").addEventListener("click", () => {
  form.reset();
  document.getElementById("product-id").value = "";
});

render();
