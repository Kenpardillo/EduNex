const API_URL = 'http://localhost:5000';

function getStoredUser() {
  try {
    const raw = localStorage.getItem('edustore_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const user = getStoredUser();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (user && user.token) {
    headers.Authorization = `Bearer ${user.token}`;
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Request failed.');
  }

  return data.data !== undefined ? data.data : data;
}

export function fetchHealth() {
  return fetch(`${API_URL}/api/health`).then((r) => r.json());
}

export function fetchStores() {
  return request('/api/stores');
}

export function fetchStoreById(id) {
  return request(`/api/stores/${id}`);
}

export function fetchCategories() {
  return request('/api/categories');
}

export function fetchProducts(search = '', categoryId = '') {
  const params = new URLSearchParams();

  if (search) params.set('search', search);
  if (categoryId) params.set('category_id', categoryId);

  const query = params.toString();
  return request(`/api/products${query ? `?${query}` : ''}`);
}

export function fetchProductPrices(id) {
  return request(`/api/products/${id}/prices`);
}

export function loginUser(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerUser({ fullName, email, password, phone }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ fullName, email, password, phone }),
  });
}

export function fetchMyStore() {
  return request('/api/seller/me');
}

export function updateListing(listingId, { price, stockQuantity, isAvailable }) {
  return request(`/api/seller/listings/${listingId}`, {
    method: 'PUT',
    body: JSON.stringify({ price, stockQuantity, isAvailable }),
  });
}

export function fetchAdminOverview() {
  return request('/api/admin/overview');
}

export function fetchAdminUsers() {
  return request('/api/admin/users');
}

export function fetchAdminStores() {
  return request('/api/admin/stores');
}

export async function fetchAnalyticsSummary() {
  const res = await fetch(`${API_URL}/api/analytics/summary`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Failed to load analytics.');
  }
  return res.json();
}