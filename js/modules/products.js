import { products as fallbackProducts } from '../data.js';
import { setActiveCategory, applyFiltersAndSort } from './filters.js';
import { isAdmin } from './authState.js';
import { apiCreateItem, apiDeleteItem, apiGetItems, apiUpdateItem } from './apiClient.js';

let currentFilter = 'all';
let currentPage = 1;
let productsState = [];
let lastFilteredProducts = [];
const ITEMS_PER_PAGE = 8;
const POPULARITY_KEY = 'product_popularity';

export function getProductsState() {
  return productsState;
}

function getProductKey(product) {
  return String(product.backendId || product.id);
}

function normalizeProduct(raw, index) {
  const backendId = raw?._id || raw?.id || null;
  const fallbackId = index + 1;

  return {
    id: Number(raw?.id) || fallbackId,
    backendId,
    name: raw?.name || `Товар ${fallbackId}`,
    category: raw?.category || 'Інше',
    type: raw?.type || 'Товар',
    price: Number(raw?.price) || 0,
    description: raw?.description || 'Опис відсутній',
    imageUrl: raw?.imageUrl || `https://loremflickr.com/600/800/fashion?lock=${1000 + fallbackId}`,
    inStock: typeof raw?.inStock === 'boolean' ? raw.inStock : true,
    popularity: Number(raw?.popularity) || 0,
  };
}

function getPopularityMap() {
  try {
    const raw = localStorage.getItem(POPULARITY_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function savePopularityMap(map) {
  try {
    localStorage.setItem(POPULARITY_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

function ensurePopularity() {
  const map = getPopularityMap();
  productsState.forEach((product) => {
    const key = getProductKey(product);
    if (typeof map[key] !== 'number') {
      map[key] = Number.isFinite(product.popularity) ? product.popularity : 0;
    }
    product.popularity = map[key];
  });
  savePopularityMap(map);
}

function incrementPopularity(productId) {
  const product = productsState.find((p) => p.id === productId);
  if (!product) return;

  const key = getProductKey(product);
  const map = getPopularityMap();
  map[key] = (map[key] || 0) + 1;
  savePopularityMap(map);
  product.popularity = map[key];
}

export async function initProducts() {
  try {
    const apiItems = await apiGetItems();
    productsState = Array.isArray(apiItems)
      ? apiItems.map((item, index) => normalizeProduct(item, index))
      : [];
  } catch {
    productsState = fallbackProducts.map((item, index) => normalizeProduct(item, index));
  }

  ensurePopularity();
  renderFilterPanel();
  renderAdminToolbar();
  renderProducts(productsState, { resetPage: true });

  document.addEventListener('authChanged', () => {
    renderAdminToolbar();
    renderProducts(lastFilteredProducts, { resetPage: false });
  });
}

function renderAdminToolbar() {
  const section = document.getElementById('products');
  if (!section) return;

  let toolbar = document.getElementById('admin-products-toolbar');
  if (!isAdmin()) {
    if (toolbar) toolbar.remove();
    return;
  }

  if (!toolbar) {
    toolbar = document.createElement('div');
    toolbar.id = 'admin-products-toolbar';
    toolbar.className = 'admin-products-toolbar';
    toolbar.innerHTML = `
      <button type="button" class="btn btn-primary" id="admin-add-product-btn">+ Додати товар</button>
      <span class="badge badge-accent">Режим адміністратора</span>
    `;
    const sortRow = document.getElementById('sort-price-row');
    if (sortRow?.parentElement) {
      sortRow.insertAdjacentElement('afterend', toolbar);
    }

    toolbar.querySelector('#admin-add-product-btn')?.addEventListener('click', handleAdminAddProduct);
  }
}

async function handleAdminAddProduct() {
  const name = prompt('Назва товару:')?.trim();
  if (!name) return;
  const category = prompt('Категорія:', 'Інше')?.trim() || 'Інше';
  const type = prompt('Тип товару:', 'Товар')?.trim() || 'Товар';
  const priceInput = prompt('Ціна (грн):', '1000');
  const price = Number(priceInput);
  if (!Number.isFinite(price) || price < 0) {
    alert('Некоректна ціна');
    return;
  }
  const description = prompt('Опис:', 'Новий товар')?.trim() || 'Новий товар';
  const imageUrl = prompt('URL зображення:', 'https://loremflickr.com/600/400/fashion?lock=999')?.trim() || 'https://loremflickr.com/600/400/fashion?lock=999';

  const payload = { name, category, type, price, description, imageUrl, inStock: true, popularity: 0 };

  try {
    const created = await apiCreateItem(payload);
    const normalized = normalizeProduct(created || payload, productsState.length);
    if (!normalized.id) {
      normalized.id = Math.max(0, ...productsState.map((p) => Number(p.id) || 0)) + 1;
    }

    productsState.push(normalized);
    const map = getPopularityMap();
    map[getProductKey(normalized)] = 0;
    savePopularityMap(map);
    renderFilterPanel();
    applyFiltersAndSort({ resetPage: true });
  } catch (err) {
    alert(err.message || 'Не вдалося додати товар');
  }
}

function renderFilterPanel() {
  const filterPanel = document.getElementById('filter-panel');
  if (!filterPanel) return;
  filterPanel.innerHTML = '';
  
  const categories = [...new Set(productsState.map(p => p.category))];
  
  const allBtn = document.createElement('button');
  allBtn.className = 'filter-btn filter-all active';
  allBtn.dataset.category = 'all';
  allBtn.textContent = 'Всі';
  allBtn.addEventListener('click', () => handleFilterClick('all'));
  filterPanel.appendChild(allBtn);
  
  categories.forEach(category => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn';
    btn.dataset.category = category;
    btn.textContent = category;
    btn.addEventListener('click', () => handleFilterClick(category));
    filterPanel.appendChild(btn);
  });
}

function handleFilterClick(category) {
  currentFilter = category;
  
  const buttons = document.querySelectorAll('.filter-btn');
  buttons.forEach(btn => btn.classList.remove('active'));
  
  const activeBtn = document.querySelector(`[data-category="${category}"]`);
  if (activeBtn) {
    activeBtn.classList.add('active');
  }
  
  setActiveCategory(category);
  applyFiltersAndSort({ resetPage: true });
}

function getPaginationContainer() {
  let container = document.getElementById('products-pagination');
  if (container) return container;

  const grid = document.getElementById('product-grid');
  if (!grid || !grid.parentElement) return null;

  container = document.createElement('div');
  container.id = 'products-pagination';
  container.className = 'products-pagination';
  grid.insertAdjacentElement('afterend', container);
  return container;
}

function renderPagination(totalPages, hasItems) {
  const container = getPaginationContainer();
  if (!container) return;

  if (!hasItems || totalPages <= 1) {
    container.innerHTML = '';
    container.setAttribute('hidden', '');
    return;
  }

  container.removeAttribute('hidden');
  container.innerHTML = '';

  const prevBtn = document.createElement('button');
  prevBtn.className = 'pagination-btn';
  prevBtn.type = 'button';
  prevBtn.textContent = '←';
  prevBtn.disabled = currentPage === 1;
  prevBtn.setAttribute('aria-label', 'Попередня сторінка');
  prevBtn.addEventListener('click', () => {
    if (currentPage <= 1) return;
    currentPage -= 1;
    renderProducts(lastFilteredProducts);
  });
  container.appendChild(prevBtn);

  for (let page = 1; page <= totalPages; page += 1) {
    const pageBtn = document.createElement('button');
    pageBtn.className = 'pagination-btn';
    pageBtn.type = 'button';
    pageBtn.textContent = String(page);
    pageBtn.setAttribute('aria-label', `Сторінка ${page}`);
    if (page === currentPage) {
      pageBtn.classList.add('active');
      pageBtn.setAttribute('aria-current', 'page');
    }

    pageBtn.addEventListener('click', () => {
      if (currentPage === page) return;
      currentPage = page;
      renderProducts(lastFilteredProducts);
    });

    container.appendChild(pageBtn);
  }

  const nextBtn = document.createElement('button');
  nextBtn.className = 'pagination-btn';
  nextBtn.type = 'button';
  nextBtn.textContent = '→';
  nextBtn.disabled = currentPage === totalPages;
  nextBtn.setAttribute('aria-label', 'Наступна сторінка');
  nextBtn.addEventListener('click', () => {
    if (currentPage >= totalPages) return;
    currentPage += 1;
    renderProducts(lastFilteredProducts);
  });
  container.appendChild(nextBtn);
}

export function renderProducts(filtered, options = {}) {
  const { resetPage = false } = options;
  lastFilteredProducts = filtered;
  if (resetPage) {
    currentPage = 1;
  }

  const grid = document.getElementById('product-grid');
  grid.innerHTML = '';

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const items = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  
  if (filtered.length === 0) {
    const noResults = document.createElement('p');
    noResults.className = 'no-results';
    noResults.textContent = 'Товарів не знайдено';
    grid.appendChild(noResults);
    dispatchProductsFiltered(filtered);
    renderPagination(totalPages, false);
    return;
  }
  
  items.forEach(product => {
    const card = document.createElement('article');
    card.className = 'product-card';
    
    if (!product.inStock) {
      card.classList.add('product-card--oos');
    }
    
    const desc = product.description.length > 80 
      ? product.description.substring(0, 80) + '...' 
      : product.description;

    const discountValue = 10 + (product.id % 6) * 5;
    const stockBadge = product.inStock ? 'В наявності' : 'Немає';
    const adminControls = isAdmin()
      ? `
        <div class="admin-product-actions">
          <button class="btn btn-outline admin-edit-btn" data-product-id="${product.id}">Редагувати</button>
          <button class="btn btn-outline admin-delete-btn" data-product-id="${product.id}">Видалити</button>
        </div>
      `
      : '';
    
    card.innerHTML = `
      <div class="image-shell" data-overlay-shell tabindex="0" aria-label="Зображення товару ${product.name}">
        <img src="${product.imageUrl}" alt="${product.name}" loading="lazy" class="product-card-img">
        <div class="image-overlay" aria-hidden="true">
          <span class="image-overlay-chip image-overlay-chip--accent">-${discountValue}%</span>
          <span class="image-overlay-chip">${stockBadge}</span>
        </div>
      </div>
      <div class="product-info">
        <span class="badge badge-accent">${product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-price">₴${product.price}</p>
        <p class="product-popularity">Популярність: ${product.popularity || 0}</p>
        <p class="product-desc">${desc}</p>
        <button class="product-add-btn btn btn-primary" data-product-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
          ${product.inStock ? 'До кошика' : 'Немає в наявності'}
        </button>
        ${adminControls}
      </div>
    `;
    
    const addBtn = card.querySelector('.product-add-btn');
    addBtn.addEventListener('click', () => handleAddToCart(product));

  card.querySelector('.admin-edit-btn')?.addEventListener('click', () => handleAdminEditProduct(product.id));
  card.querySelector('.admin-delete-btn')?.addEventListener('click', () => handleAdminDeleteProduct(product.id));
    
    grid.appendChild(card);
  });

  dispatchProductsFiltered(filtered);
  renderPagination(totalPages, true);
}

async function handleAdminEditProduct(productId) {
  const product = productsState.find((p) => p.id === productId);
  if (!product) return;

  const name = prompt('Нова назва товару:', product.name)?.trim();
  if (!name) return;
  const priceInput = prompt('Нова ціна:', String(product.price));
  const price = Number(priceInput);
  if (!Number.isFinite(price) || price < 0) {
    alert('Некоректна ціна');
    return;
  }

  const payload = { name, price };

  try {
    const targetId = product.backendId || product.id;
    await apiUpdateItem(targetId, payload);
    product.name = name;
    product.price = price;
    applyFiltersAndSort({ resetPage: false });
  } catch (err) {
    alert(err.message || 'Не вдалося оновити товар');
  }
}

async function handleAdminDeleteProduct(productId) {
  if (!confirm('Видалити товар?')) return;

  try {
    const product = productsState.find((p) => p.id === productId);
    if (!product) return;

    const targetId = product.backendId || product.id;
    await apiDeleteItem(targetId);
    const index = productsState.findIndex((p) => p.id === productId);
    if (index >= 0) productsState.splice(index, 1);
    renderFilterPanel();
    applyFiltersAndSort({ resetPage: true });
  } catch (err) {
    alert(err.message || 'Не вдалося видалити товар');
  }
}

function dispatchProductsFiltered(filtered) {
  document.dispatchEvent(new CustomEvent('productsFiltered', {
    detail: { products: filtered }
  }));
}

function handleAddToCart(product) {
  incrementPopularity(product.id);
  const event = new CustomEvent('addToCart', { detail: { product } });
  document.dispatchEvent(event);
  applyFiltersAndSort({ resetPage: false });
}
