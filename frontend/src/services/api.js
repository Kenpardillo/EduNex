
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function getStoredUser() {
  try {
    const raw = localStorage.getItem('edustore_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Reusable API request function
async function request(path, options = {}) {
  const user = getStoredUser();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // Attach the real JWT token when available
  if (user && user.token) {
    headers.Authorization = `Bearer ${user.token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Request failed.');
  }

  return data.data !== undefined ? data.data : data;
}

// HEALTH CHECK
export function fetchHealth() {
  return fetch(`${API_URL}/api/health`).then(async (response) => {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Backend connection failed.');
    }

    return data;
  });
}

// STORES
export function fetchStores() {
  return request('/api/stores');
}

export function fetchStoreById(id) {
  return request(`/api/stores/${id}`);
}

// CATEGORIES
export function fetchCategories() {
  return request('/api/categories');
}

// PRODUCTS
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

export function fetchRecommendations({ productName, budget, category }) {
  return request('/api/recommend', {
    method: 'POST',
    body: JSON.stringify({
      product_name: productName,
      budget,
      category,
    }),
  });
}

export function fetchProductComparison(productName) {
  const params = new URLSearchParams({ product: productName });
  return request(`/api/compare?${params.toString()}`);
}

// AUTHENTICATION
// Uses the actual backend login endpoint and JWT token
export function loginUser(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

// REGISTER
export function registerUser({ fullName, email, password, phone }) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName,
      email: email.trim().toLowerCase(),
      password,
      phone,
    }),
  });
}

// SELLER DASHBOARD
export function fetchMyStore() {
  return request('/api/seller/me');
}

export function updateListing(
  listingId,
  { price, stockQuantity, isAvailable }
) {
  return request(`/api/seller/listings/${listingId}`, {
    method: 'PUT',
    body: JSON.stringify({
      price,
      stockQuantity,
      isAvailable,
    }),
  });
}

// ADMIN DASHBOARD
export function fetchAdminOverview() {
  return request('/api/admin/overview');
}

export function fetchAdminUsers() {
  return request('/api/admin/users');
}

export function fetchAdminStores() {
  return request('/api/admin/stores');
}

// ANALYTICS
export function fetchAnalyticsSummary() {
  return request('/api/analytics/summary');
}
