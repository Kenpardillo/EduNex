// frontend/src/services/notifications.js

const NOTIF_KEY = 'edustore_notifications';
const PRICE_KEY = 'edustore_last_prices';
const FAV_KEY   = 'edustore_favorites';

export function getNotifications() {
  try {
    return JSON.parse(localStorage.getItem(NOTIF_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveNotifications(notifs) {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
  window.dispatchEvent(new Event('notifications-updated'));
}

export function pushNotification(message, type = 'info') {
  const notifs = getNotifications();
  notifs.unshift({
    id: Date.now() + Math.random(),
    message,
    type,
    read: false,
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
  const favorites  = JSON.parse(localStorage.getItem(FAV_KEY)) || [];
  const lastPrices = JSON.parse(localStorage.getItem(PRICE_KEY)) || {};

  const latestPrices = {
    'Ballpen Black 0.7mm': 9.5,
    'Ballpen Blue 0.7mm': 10.5,
    'Bond Paper A4 500 Sheets': 165,
    'Crayons 24 Colors': 80,
    'Ruler 12 Inches': 13.5,
    'School Bag': 315,
  };

  let updatedAny = false;

  favorites.forEach((fav) => {
    const name = typeof fav === 'string' ? fav : fav.name;
    const oldPrice = lastPrices[name];
    const newPrice = latestPrices[name];

    if (newPrice && oldPrice && newPrice < oldPrice) {
      pushNotification(
        `Price Drop! "${name}" is now ₱${newPrice.toFixed(2)} (was ₱${oldPrice.toFixed(2)}).`,
        'price_drop'
      );
      lastPrices[name] = newPrice;
      updatedAny = true;
    }
  });

  if (updatedAny) {
    localStorage.setItem(PRICE_KEY, JSON.stringify(lastPrices));
  }

  pushNotification(
    `Welcome back, ${userName}! Your price alerts are active.`,
    'login'
  );
}

export function handleLogoutNotification() {
  clearNotifications();
}