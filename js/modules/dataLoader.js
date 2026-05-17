import { offers as fallbackOffers, news as fallbackNews, gallery as fallbackGallery } from '../data.js';

const cache = new Map();

async function fetchJson(path) {
  if (cache.has(path)) {
    return cache.get(path);
  }

  const promise = fetch(path)
    .then((res) => {
      if (!res.ok) {
        throw new Error(`Failed to load ${path}: ${res.status}`);
      }
      return res.json();
    })
    .catch((error) => {
      console.warn(`[dataLoader] ${error.message}`);
      return null;
    });

  cache.set(path, promise);
  return promise;
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

export async function getOffers() {
  const data = await fetchJson('/data/offers.json');
  const items = ensureArray(data);
  return items.length ? items : fallbackOffers;
}

export async function getNews() {
  const data = await fetchJson('/data/news.json');
  const items = ensureArray(data);
  return items.length ? items : fallbackNews;
}

export async function getGallery() {
  const data = await fetchJson('/hardcoded-items.json');
  const items = ensureArray(data?.collections?.gallery);
  return items.length ? items : fallbackGallery;
}

export async function getPromoItems() {
  const data = await fetchJson('/data/promo.json');
  return ensureArray(data);
}
