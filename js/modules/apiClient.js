import { authHeaders } from './authState.js';

const API = 'http://localhost:5001';

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, options);
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message = data?.message || `Request failed: ${res.status}`;
    throw new Error(message);
  }

  return data;
}

export function apiRegister(payload) {
  return request('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function apiLogin(payload) {
  return request('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function apiGetItems() {
  return request('/api/items');
}

export function apiCreateItem(payload) {
  return request('/api/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  });
}

export function apiUpdateItem(id, payload) {
  return request(`/api/items/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(payload),
  });
}

export function apiDeleteItem(id) {
  return request(`/api/items/${id}`, {
    method: 'DELETE',
    headers: { ...authHeaders() },
  });
}
