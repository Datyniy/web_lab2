import { products } from '../data.js';
import { renderProducts } from './products.js';

let currentCategory = 'all';
let debounceTimer = null;

export function setActiveCategory(category) {
  currentCategory = category;
}

export function initFilters() {
  const keywordInput = document.getElementById('filter-keyword');
  const priceMin = document.getElementById('price-min');
  const priceMax = document.getElementById('price-max');
  const sortSelect = document.getElementById('sort-select');

  const handleDebounced = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      applyFiltersAndSort({ resetPage: true });
    }, 300);
  };

  keywordInput.addEventListener('input', handleDebounced);
  priceMin.addEventListener('input', handleDebounced);
  priceMax.addEventListener('input', handleDebounced);
  sortSelect.addEventListener('change', () => applyFiltersAndSort({ resetPage: true }));
}

export function applyFiltersAndSort(options = {}) {
  const { resetPage = true } = options;
  const keywordInput = document.getElementById('filter-keyword');
  const priceMin = document.getElementById('price-min');
  const priceMax = document.getElementById('price-max');
  const sortSelect = document.getElementById('sort-select');
  const errorSpan = document.getElementById('filter-error');

  const keyword = keywordInput.value.toLowerCase().trim();
  const minValue = priceMin.value ? parseFloat(priceMin.value) : null;
  const maxValue = priceMax.value ? parseFloat(priceMax.value) : null;

  if (minValue !== null && maxValue !== null && minValue > maxValue) {
    errorSpan.textContent = 'Мінімальна ціна не може бути більше максимальної';
    return;
  }

  errorSpan.textContent = '';

  let filtered = products.slice();

  if (currentCategory !== 'all') {
    filtered = filtered.filter(p => p.category === currentCategory);
  }

  if (keyword) {
    filtered = filtered.filter(p => {
      const name = p.name.toLowerCase();
      const desc = p.description.toLowerCase();
      return name.includes(keyword) || desc.includes(keyword);
    });
  }

  if (minValue !== null) {
    filtered = filtered.filter(p => p.price >= minValue);
  }

  if (maxValue !== null) {
    filtered = filtered.filter(p => p.price <= maxValue);
  }

  const sortValue = sortSelect.value;

  if (sortValue === 'name-asc') {
    filtered.sort((a, b) => a.name.localeCompare(b.name, 'uk'));
  } else if (sortValue === 'name-desc') {
    filtered.sort((a, b) => b.name.localeCompare(a.name, 'uk'));
  } else if (sortValue === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortValue === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  }

  renderProducts(filtered, { resetPage });
}
