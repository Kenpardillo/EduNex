// frontend/src/services/auth.js

import {
  checkPriceUpdatesOnLogin,
  handleLogoutNotification,
} from './notifications';

const USER_KEY = 'edustore_user';

export function saveSession(result) {
  const user = result?.user || result || {};
  localStorage.setItem(USER_KEY, JSON.stringify(user));

  if (result?.token) {
    localStorage.setItem('token', result.token);
  }

  const displayName =
    user.name ||
    `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
    'Student';

  checkPriceUpdatesOnLogin(displayName);
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function isAuthenticated() {
  return !!localStorage.getItem(USER_KEY);
}

export function logout() {
  handleLogoutNotification();

  // Clear ALL possible user/session keys
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('edustore_user');
  sessionStorage.clear();

  // Redirect to the Home landing page
  window.location.replace('/');
}

// The Navbar imports "clearSession", so export logout under that name too.
export { logout as clearSession };