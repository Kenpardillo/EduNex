
import { checkFavoritePriceChanges } from './notifications';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ================= STORED USER =================
function getStoredUser() {
  try {
    const raw =
      localStorage.getItem('edustore_user') ||
      sessionStorage.getItem('edustore_user');

    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ================= REUSABLE API REQUEST =================
async function request(path, options = {}) {
  const user = getStoredUser();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (user?.token) {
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

// ================= HEALTH CHECK =================
export function fetchHealth() {
  return fetch(`${API_URL}/api/health`).then(async (response) => {
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Backend connection failed.');
    }

    return data;
  });
}

// ================= STORES =================
export function fetchStores() {
  return request('/api/stores');
}

export function fetchStoreById(id) {
  return request(`/api/stores/${id}`);
}

// ================= CATEGORIES =================
export function fetchCategories() {
  return request('/api/categories');
}

// ================= PRODUCTS =================
export async function fetchProducts(search = '', categoryId = '') {
  const params = new URLSearchParams();

  if (search) params.set('search', search);
  if (categoryId) params.set('category_id', categoryId);

  const query = params.toString();

  const products = await request(
    `/api/products${query ? `?${query}` : ''}`
  );

  checkFavoritePriceChanges(products);

  return products;
}

export function fetchProductPrices(id) {
  return request(`/api/products/${id}/prices`);
}

// ================= AI RECOMMENDATIONS =================
export function fetchProductRecommendations({
  productName,
  budget,
  category,
}) {
  return request('/api/recommend', {
    method: 'POST',
    body: JSON.stringify({
      product_name: productName,
      budget,
      category,
    }),
  });
}

export const fetchRecommendations = fetchProductRecommendations;

// ================= PRICE COMPARISON =================
export function fetchPriceComparison(productName, productId) {
  const params = new URLSearchParams({
    product: productName,
  });

  if (productId) {
    params.set('product_id', productId);
  }

  return request(`/api/compare?${params.toString()}`);
}

export const fetchProductComparison = fetchPriceComparison;

// ================= AUTHENTICATION =================
export function loginUser(email, password) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });
}

export function registerUser({
  fullName,
  email,
  password,
  phone,
  role,
  adminCode,
}) {
  return request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName,
      email: email.trim().toLowerCase(),
      password,
      phone,
      role,
      adminCode,
    }),
  });
}

export function changePassword(currentPassword, newPassword) {
  return request('/api/auth/password', {
    method: 'PATCH',
    body: JSON.stringify({
      currentPassword,
      newPassword,
    }),
  });
}

// ================= SELLER DASHBOARD =================
export function fetchMyStore() {
  return request('/api/seller/me');
}

export function fetchMySellerApplication() {
  return request('/api/seller/applications/me');
}

export function submitSellerApplication(application) {
  return request('/api/seller/applications', {
    method: 'POST',
    body: JSON.stringify(application),
  });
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

// ================= ADMIN DASHBOARD =================
export function fetchAdminOverview() {
  return request('/api/admin/overview');
}

export function fetchAdminUsers() {
  return request('/api/admin/users');
}

export function fetchAdminStores() {
  return request('/api/admin/stores');
}

export function fetchAdminSellerApplications() {
  return request('/api/admin/seller-applications');
}

export function reviewSellerApplication(
  applicationId,
  status,
  decisionNote = ''
) {
  return request(`/api/admin/seller-applications/${applicationId}`, {
    method: 'PATCH',
    body: JSON.stringify({
      status,
      decisionNote,
    }),
  });
}

// ================= ANALYTICS =================
export function fetchAnalyticsSummary() {
  return request('/api/analytics/summary');
}
