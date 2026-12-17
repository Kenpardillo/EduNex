// frontend/src/services/notifications.js

const NOTIF_KEY = 'edustore_notifications';
const PRICE_KEY = 'edustore_last_prices';
const FAV_KEY   = 'edustore_favorites';

export function getNotifications() {
  try {
    const notifications = JSON.parse(localStorage.getItem(NOTIF_KEY));
    return Array.isArray(notifications) ? notifications : [];
  } catch {
    return [];
  }
}

export function saveNotifications(notifs) {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs.slice(0, 100)));
  window.dispatchEvent(new Event('notifications-updated'));
}

export function pushNotification(message, type = 'info') {
  const isOptionalAlert = type === 'price_drop' || type === 'price_increase' || type === 'sales';
  if (isOptionalAlert && localStorage.getItem('edustore_notifications_enabled') === 'false') {
    return;
  }

  const notifs = getNotifications();
  notifs.unshift({
    id: Date.now() + Math.random(),
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
    time: new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    }),
  });
  saveNotifications(notifs);
}

export function markAllAsRead() {
  const notifs = getNotifications().map((n) => ({ ...n, read: true }));
  saveNotifications(notifs);
}

export function clearNotifications() {
  localStorage.removeItem(NOTIF_KEY);
  window.dispatchEvent(new Event('notifications-updated'));
}

export function checkPriceUpdatesOnLogin(userName = 'Student') {
  pushNotification(
    `You signed in as ${userName}.`,
    'login'
  );
}

export function checkFavoritePriceChanges(products) {
  if (!Array.isArray(products) || products.length === 0) return;

  let favorites;
  let lastPrices;
  try {
    favorites = JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    lastPrices = JSON.parse(localStorage.getItem(PRICE_KEY)) || {};
  } catch {
    console.error('Unable to read saved favorites or their price history.');
    return;
  }
  if (!Array.isArray(favorites) || !lastPrices || typeof lastPrices !== 'object' || Array.isArray(lastPrices)) return;

  let changed = false;
  favorites.forEach((favorite) => {
    const name = typeof favorite === 'string' ? favorite : favorite?.name;
    if (!name) return;
    const favoriteId = typeof favorite === 'string' ? null : favorite.id;

    const product = products.find((item) => (
      (favoriteId != null
        && String(item.product_id ?? item.id ?? '') === String(favoriteId))
      || item.product_name?.toLowerCase() === name.toLowerCase()
    ));
    const currentPrice = Number(product?.lowest_price);
    if (!Number.isFinite(currentPrice) || currentPrice <= 0) return;

    const key = String(favoriteId ?? name);
    const previousPrice = Number(lastPrices[key] ?? lastPrices[name] ?? favorite?.price);
    if (Number.isFinite(previousPrice) && previousPrice > 0 && currentPrice !== previousPrice) {
      const increased = currentPrice > previousPrice;
      pushNotification(
        `${increased ? 'Price increased' : 'Price dropped'}: "${name}" is now ₱${currentPrice.toFixed(2)} (was ₱${previousPrice.toFixed(2)}).`,
        increased ? 'price_increase' : 'price_drop'
      );
    }

    lastPrices[key] = currentPrice;
    lastPrices[name] = currentPrice;
    changed = true;
  });

  if (changed) localStorage.setItem(PRICE_KEY, JSON.stringify(lastPrices));
}

export function checkSalesUpdates(report, accountKey = 'default') {
  const revenue = Number(report?.kpis?.total_revenue);
  if (!Number.isFinite(revenue) || revenue < 0) return;

  const snapshotKey = `edustore_sales_snapshot_${accountKey}`;
  const savedRevenue = localStorage.getItem(snapshotKey);
  const previousRevenue = savedRevenue === null ? null : Number(savedRevenue);
  if (previousRevenue !== null && Number.isFinite(previousRevenue) && previousRevenue >= 0 && revenue > previousRevenue) {
    pushNotification(
      `Sales revenue increased by ₱${(revenue - previousRevenue).toFixed(2)} to ₱${revenue.toFixed(2)} since your last analytics update.`,
      'sales'
    );
  }

  localStorage.setItem(snapshotKey, String(revenue));
}

export function handleLogoutNotification() {
  let userName = 'your account';
  try {
    const storedUser = localStorage.getItem('edustore_user') || sessionStorage.getItem('edustore_user');
    const user = storedUser ? JSON.parse(storedUser) : null;
    userName = user?.name || user?.email || userName;
  } catch {
    userName = 'your account';
  }
  pushNotification(`You signed out of ${userName}.`, 'logout');
}