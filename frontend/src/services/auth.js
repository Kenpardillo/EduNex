const STORAGE_KEY = 'edustore_user';

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveSession(session) {
  // API returns { user: {...}, token }. The rest of the app expects flat
  // fields (full_name, email, role, token), so flatten before storing.
  const normalized =
    session && session.user
      ? { ...session.user, token: session.token }
      : session;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new Event('edustore-auth-changed'));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new Event('edustore-auth-changed'));
}