import { products } from '../data.js';
import { setActiveCategory, applyFiltersAndSort } from './filters.js';

let currentFilter = 'all';
let currentPage = 1;
let lastFilteredProducts = products;
const ITEMS_PER_PAGE = 8;

export function initProducts() {
  renderFilterPanel();
  renderProducts(products, { resetPage: true });
}

function renderFilterPanel() {
  const filterPanel = document.getElementById('filter-panel');
  
  const categories = [...new Set(products.map(p => p.category))];
  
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
        <p class="product-desc">${desc}</p>
        <button class="product-add-btn btn btn-primary" data-product-id="${product.id}" ${!product.inStock ? 'disabled' : ''}>
          ${product.inStock ? 'До кошика' : 'Немає в наявності'}
        </button>
      </div>
    `;
    
    const addBtn = card.querySelector('.product-add-btn');
    addBtn.addEventListener('click', () => handleAddToCart(product));
    
    grid.appendChild(card);
  });

  dispatchProductsFiltered(filtered);
  renderPagination(totalPages, true);
}

function dispatchProductsFiltered(filtered) {
  document.dispatchEvent(new CustomEvent('productsFiltered', {
    detail: { products: filtered }
  }));
}

function handleAddToCart(product) {
  const event = new CustomEvent('addToCart', { detail: { product } });
  document.dispatchEvent(event);
}
