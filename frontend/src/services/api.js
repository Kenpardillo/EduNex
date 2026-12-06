const API_URL = 'http://localhost:5000';

async function request(path) {
  const response = await fetch(`${API_URL}${path}`);
  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || 'Request failed.');
  }

  return data.data;
}

export async function fetchHealth() {
  const response = await fetch(`${API_URL}/api/health`);
  return response.json();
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