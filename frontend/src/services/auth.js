// frontend/src/services/auth.js

import {
  checkPriceUpdatesOnLogin,
  handleLogoutNotification,
} from './notifications';

const USER_KEY = 'edustore_user';

export function saveSession(result, rememberMe = true) {
  const user = result?.user || result || {};
  const storage = rememberMe ? localStorage : sessionStorage;
  const otherStorage = rememberMe ? sessionStorage : localStorage;
  storage.setItem(USER_KEY, JSON.stringify(user));
  otherStorage.removeItem(USER_KEY);
  otherStorage.removeItem('token');

  if (result?.token) {
    storage.setItem('token', result.token);
  }

  const displayName =
    user.name ||
    `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
    'Student';

  checkPriceUpdatesOnLogin(displayName);
}

export function getCurrentUser() {
  try {
    const storedUser = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
}

export function getStoredUser() {
  return getCurrentUser();
}

export function userHasRole(user, role) {
  const roles = Array.isArray(user?.roles) ? user.roles : [];
  return roles.includes(role) || user?.role === role;
}

export function refreshStoredSession(session) {
  const storage = localStorage.getItem(USER_KEY) ? localStorage : sessionStorage;
  const currentUser = getCurrentUser() || {};
  const updatedUser = {
    ...currentUser,
    role: session.role,
    roles: session.roles,
  };
  storage.setItem(USER_KEY, JSON.stringify(updatedUser));
  if (session.token) storage.setItem('token', session.token);
  window.dispatchEvent(new Event('edustore-session-update'));
}

export function isAuthenticated() {
  return !!(localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY));
}

export function logout() {
  handleLogoutNotification();

  // Clear ALL possible user/session keys
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem(USER_KEY);
  sessionStorage.removeItem('token');
  sessionStorage.clear();

  // Redirect to the Home landing page
  window.location.replace('/');
}

// The Navbar imports "clearSession", so export logout under that name too.
export { logout as clearSession };