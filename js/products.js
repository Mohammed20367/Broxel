/* =====================================================
   BROXEL — PRODUCTS & CATEGORIES RENDERING
   Loads data/categories.json and data/products.json
   (via loader.js) and renders them across pages.
   Add/edit/remove items ONLY in the JSON files —
   this script will pick up the changes automatically.
   ===================================================== */

let ALL_CATEGORIES = [];
let ALL_PRODUCTS = [];

/**
 * Loads both JSON data files once and caches them in memory.
 * @returns {Promise<{categories: Array, products: Array}>}
 */
async function loadAllData() {
  const [categories, products] = await Promise.all([
    fetchJSON(BROXEL_CONFIG.dataPaths.categories),
    fetchJSON(BROXEL_CONFIG.dataPaths.products)
  ]);

  ALL_CATEGORIES = categories || [];
  ALL_PRODUCTS = products || [];

  return { categories: ALL_CATEGORIES, products: ALL_PRODUCTS };
}

/* ---------------------------------------------------
   HOME PAGE
--------------------------------------------------- */
async function initHomePage() {
  const { categories, products } = await loadAllData();

  renderFeaturedCategories(categories);
  renderFeaturedProducts(products);
}

function renderFeaturedCategories(categories) {
  const grid = document.getElementById("featuredCategoriesGrid");
  if (!grid) return;

  const limit = BROXEL_CONFIG.featuredCategoriesLimit;
  const items = categories.slice(0, limit);

  if (items.length === 0) {
    grid.innerHTML = `<p class="no-results">Categories will appear here once added to data/categories.json.</p>`;
    return;
  }

  grid.innerHTML = items.map(buildCategoryCardHTML).join("");
  grid.classList.add("fade-in");

  // Link each category card to the products page filtered on that category
  grid.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      const catId = card.getAttribute("data-category-id");
      window.location.href = `products.html?category=${encodeURIComponent(catId)}`;
    });
  });
}

function renderFeaturedProducts(products) {
  const grid = document.getElementById("featuredProductsGrid");
  if (!grid) return;

  const limit = BROXEL_CONFIG.featuredProductsLimit;
  const items = products.slice(0, limit);

  if (items.length === 0) {
    grid.innerHTML = `<p class="no-results">Products will appear here once added to data/products.json.</p>`;
    return;
  }

  grid.innerHTML = items.map(buildProductCardHTML).join("");
  grid.classList.add("fade-in");
}

/* ---------------------------------------------------
   PRODUCTS PAGE
--------------------------------------------------- */
async function initProductsPage() {
  const { categories, products } = await loadAllData();

  populateCategoryFilter(categories);
  renderCategoryBlocks(categories, products);
  setupSearchAndFilter(categories, products);

  // Support ?category=xyz deep-linking from homepage category cards
  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("category");
  if (preselected) {
    const select = document.getElementById("categoryFilter");
    if (select) {
      select.value = preselected;
      filterAndRender(categories, products);
    }
  }
}

function populateCategoryFilter(categories) {
  const select = document.getElementById("categoryFilter");
  if (!select) return;

  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat.id;
    option.textContent = cat.title;
    select.appendChild(option);
  });
}

function renderCategoryBlocks(categories, products) {
  const container = document.getElementById("categoriesContainer");
  if (!container) return;

  if (categories.length === 0) {
    container.innerHTML = `<p class="no-results">No categories found. Add some to data/categories.json.</p>`;
    return;
  }

  container.innerHTML = categories.map((cat) => {
    const catProducts = products.filter((p) => p.category === cat.id);
    return buildCategoryBlockHTML(cat, catProducts);
  }).join("");
}

function setupSearchAndFilter(categories, products) {
  const searchInput = document.getElementById("productSearch");
  const categorySelect = document.getElementById("categoryFilter");

  if (searchInput) {
    searchInput.addEventListener("input", () => filterAndRender(categories, products));
  }
  if (categorySelect) {
    categorySelect.addEventListener("change", () => filterAndRender(categories, products));
  }
}

function filterAndRender(categories, products) {
  const searchInput = document.getElementById("productSearch");
  const categorySelect = document.getElementById("categoryFilter");
  const noResultsMessage = document.getElementById("noResultsMessage");

  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const selectedCategory = categorySelect ? categorySelect.value : "all";

  let filteredProducts = products;

  if (selectedCategory !== "all") {
    filteredProducts = filteredProducts.filter((p) => p.category === selectedCategory);
  }

  if (query) {
    filteredProducts = filteredProducts.filter((p) =>
      p.name.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query)
    );
  }

  const relevantCategories = selectedCategory === "all"
    ? categories
    : categories.filter((c) => c.id === selectedCategory);

  const container = document.getElementById("categoriesContainer");
  if (!container) return;

  if (filteredProducts.length === 0) {
    container.innerHTML = "";
    if (noResultsMessage) noResultsMessage.hidden = false;
    return;
  }

  if (noResultsMessage) noResultsMessage.hidden = true;

  container.innerHTML = relevantCategories.map((cat) => {
    const catProducts = filteredProducts.filter((p) => p.category === cat.id);
    if (catProducts.length === 0) return "";
    return buildCategoryBlockHTML(cat, catProducts);
  }).join("");
}

/* ---------------------------------------------------
   FOOTER CATEGORIES (all pages)
--------------------------------------------------- */
async function renderFooterCategories() {
  const footerCatWrap = document.getElementById("footerCategories");
  if (!footerCatWrap) return;

  // Reuse cached data if already loaded on this page, otherwise fetch it
  const categories = ALL_CATEGORIES.length
    ? ALL_CATEGORIES
    : await fetchJSON(BROXEL_CONFIG.dataPaths.categories) || [];

  const heading = footerCatWrap.querySelector("h4");
  const links = categories.slice(0, 6).map((cat) =>
    `<a href="products.html?category=${encodeURIComponent(cat.id)}">${escapeHTML(cat.title)}</a>`
  ).join("");

  footerCatWrap.innerHTML = "";
  if (heading) footerCatWrap.appendChild(heading);
  else {
    const h4 = document.createElement("h4");
    h4.textContent = "Categories";
    footerCatWrap.appendChild(h4);
  }
  footerCatWrap.insertAdjacentHTML("beforeend", links);
}

/* ---------------------------------------------------
   HTML BUILDERS
--------------------------------------------------- */
function buildCategoryCardHTML(cat) {
  const imagePath = resolveImagePath(cat.image, cat.id);
  return `
    <div class="category-card slide-up" data-category-id="${escapeAttr(cat.id)}">
      <img src="${escapeAttr(imagePath)}" alt="${escapeAttr(cat.title)}" loading="lazy" />
      <div class="category-card-body">
        <h3>${escapeHTML(cat.title)}</h3>
        <p>${escapeHTML(cat.description)}</p>
      </div>
    </div>
  `;
}

function buildProductCardHTML(product) {
  const specsHTML = (product.specifications || [])
    .slice(0, 3)
    .map((spec) => `<li>${escapeHTML(spec)}</li>`)
    .join("");

  const waMessage = `مرحبًا، أنا مهتم بـ "${product.name}" (رقم: ${product.id}).`;
  const waLink = getWhatsappLink(waMessage);
  const imagePath = resolveImagePath(product.image, product.category);

  return `
    <div class="product-card slide-up" data-product-id="${escapeAttr(product.id)}">
      <div class="product-card-image">
        <img src="${escapeAttr(imagePath)}" alt="${escapeAttr(product.name)}" loading="lazy" />
      </div>
      <div class="product-card-body">
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-desc">${escapeHTML(product.description)}</p>
        ${specsHTML ? `<ul class="product-specs">${specsHTML}</ul>` : ""}
        <div class="product-footer">
          <span class="product-price">${escapeHTML(product.price)}</span>
          <a href="${waLink}" target="_blank" class="whatsapp-btn">
            <img src="assets/icons/whatsapp.svg" alt="" />
            واتساب
          </a>
        </div>
      </div>
    </div>
  `;
}

function buildCategoryBlockHTML(category, products) {
  const productsHTML = products.length
    ? products.map(buildProductCardHTML).join("")
    : `<p class="no-results">لا توجد منتجات متاحة في هذه الفئة حاليًا.</p>`;
  const imagePath = resolveImagePath(category.image, category.id);

  return `
    <div class="category-block" id="category-${escapeAttr(category.id)}">
      <div class="category-block-header fade-in">
        <img src="${escapeAttr(imagePath)}" alt="${escapeAttr(category.title)}" loading="lazy" />
        <div class="category-block-header-text">
          <h2>${escapeHTML(category.title)}</h2>
          <p>${escapeHTML(category.description)}</p>
        </div>
      </div>
      <div class="products-grid">
        ${productsHTML}
      </div>
    </div>
  `;
}

/* ---------------------------------------------------
   UTILITIES
--------------------------------------------------- */
function escapeHTML(str) {
  if (str === undefined || str === null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeAttr(str) {
  return escapeHTML(str).replace(/"/g, "&quot;");
}

function resolveImagePath(imagePath, fallbackKey) {
  if (!imagePath) {
    const fallbackMap = {
      lighting: "assets/images/lighting.svg",
      power: "assets/images/power.svg",
      "smart-locks": "assets/images/locks.svg",
      fans: "assets/images/fans.svg",
      "panel-lights": "assets/images/panels.svg",
      controls: "assets/images/controls.svg"
    };
    return fallbackMap[fallbackKey] || "assets/images/about.svg";
  }

  if (imagePath.startsWith("http") || imagePath.startsWith("data:")) return imagePath;
  if (imagePath.startsWith("assets/") || imagePath.startsWith("images/")) return imagePath;
  return `images/${imagePath}`;
}