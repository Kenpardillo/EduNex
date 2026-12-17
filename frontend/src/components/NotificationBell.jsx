import { useEffect, useState } from 'react';
import { Bell, Check, Trash2 } from 'lucide-react';
import {
  clearNotifications,
  getNotifications,
  markAllAsRead,
} from '../services/notifications';
import './NotificationBell.css';

export default function NotificationBell() {
  const [notifications, setNotifications] = useState(getNotifications);
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  useEffect(() => {
    const refresh = () => setNotifications(getNotifications());
    window.addEventListener('notifications-updated', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('notifications-updated', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return (
    <div className="notification-menu">
      <button
        type="button"
        className="notification-menu__trigger"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="notification-menu__count">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section className="notification-menu__popover" aria-label="Notifications">
          <header className="notification-menu__header">
            <div>
              <strong>Notifications</strong>
              <span>{unreadCount ? `${unreadCount} unread` : 'Updates for your account'}</span>
            </div>
            <div className="notification-menu__actions">
              <button
                type="button"
                aria-label="Mark all notifications as read"
                title="Mark all as read"
                onClick={markAllAsRead}
                disabled={!unreadCount}
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                aria-label="Clear notifications"
                title="Clear notifications"
                onClick={clearNotifications}
                disabled={!notifications.length}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </header>
          {notifications.length === 0 ? (
            <p className="notification-menu__empty">No notifications yet.</p>
          ) : (
            <ul className="notification-menu__list">
              {notifications.map((notification) => (
                <li
                  key={notification.id}
                  className={`notification-menu__item${notification.read ? '' : ' is-unread'}`}
                >
                  <span className={`notification-menu__dot notification-menu__dot--${notification.type || 'info'}`} />
                  <div>
                    <p>{notification.message}</p>
                    <time>{notification.time || ''}</time>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
