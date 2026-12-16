// frontend/src/components/Navbar.jsx

import { useState, useEffect } from 'react';
import { getNotifications, markAllAsRead } from '../services/notifications';
import { getStoredUser } from '../services/auth';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState(getNotifications());
  const [user, setUser] = useState(getStoredUser());

  useEffect(() => {
    const refreshNotifs = () => setNotifs(getNotifications());
    const refreshUser = () => setUser(getStoredUser());

    window.addEventListener('notifications-updated', refreshNotifs);
    window.addEventListener('storage', refreshUser);

    return () => {
      window.removeEventListener('notifications-updated', refreshNotifs);
      window.removeEventListener('storage', refreshUser);
    };
  }, []);

  const hasUnread = notifs.some((n) => !n.read);

  const userName =
    user?.name ||
    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
    '';

  const accountType =
    user?.role === 'student' || user?.role === 'customer'
      ? 'Student Account'
      : user?.role
      ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)} Account`
      : '';

  return (
    <>
      <style>{`
        .top-header {
          display: flex !important;
          justify-content: space-between !important;
          align-items: center !important;
          padding: 14px 28px !important;
          background: #ffffff !important;
          border-bottom: 1px solid #e8e5dc !important;
          width: 100% !important;
          box-sizing: border-box !important;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .header-left {
          display: flex !important;
          flex-direction: column !important;
          line-height: 1.2 !important;
        }
        .header-left .portal-label {
          font-size: 11px !important;
          font-weight: 700 !important;
          letter-spacing: 0.06em !important;
          color: #7a7a7a !important;
          text-transform: uppercase !important;
        }
        .header-left h1 {
          margin: 2px 0 0 !important;
          font-size: 16px !important;
          font-weight: 700 !important;
          color: #222 !important;
        }
        .header-right {
          display: flex !important;
          align-items: center !important;
          gap: 16px !important;
        }
        .notification-wrapper {
          position: relative !important;
        }
        .bell-btn {
          position: relative !important;
          width: 44px !important;
          height: 44px !important;
          border-radius: 12px !important;
          background: #f3f1eb !important;
          border: none !important;
          cursor: pointer !important;
          font-size: 20px !important;
        }
        .notif-dot {
          position: absolute !important;
          top: 8px !important;
          right: 8px !important;
          width: 10px !important;
          height: 10px !important;
          background: #e63926 !important;
          border-radius: 50% !important;
          border: 2px solid #f3f1eb !important;
        }
        .notif-dropdown {
          position: absolute !important;
          top: 54px !important;
          right: 0 !important;
          width: 320px !important;
          background: #fff !important;
          border-radius: 12px !important;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12) !important;
          border: 1px solid #e5e2d9 !important;
          z-index: 1000 !important;
          overflow: hidden !important;
        }
        .notif-header {
          display: flex !important;
          justify-content: space-between !important;
          padding: 12px 16px !important;
          background: #f8f7f3 !important;
          border-bottom: 1px solid #e5e2d9 !important;
          font-size: 14px !important;
        }
        .mark-read-btn {
          background: none !important;
          border: none !important;
          color: #e63926 !important;
          font-size: 12px !important;
          font-weight: 600 !important;
          cursor: pointer !important;
        }
        .notif-list {
          max-height: 280px !important;
          overflow-y: auto !important;
        }
        .notif-item {
          padding: 12px 16px !important;
          border-bottom: 1px solid #f0eee6 !important;
          font-size: 13px !important;
          color: #333 !important;
          display: flex !important;
          flex-direction: column !important;
          gap: 4px !important;
        }
        .notif-item.unread {
          background: #fdf6f5 !important;
        }
        .notif-time {
          font-size: 11px !important;
          color: #888 !important;
        }
        .notif-empty {
          padding: 16px !important;
          text-align: center !important;
          color: #888 !important;
          font-size: 13px !important;
        }
        .profile-block {
          display: flex !important;
          align-items: center !important;
          gap: 10px !important;
        }
        .profile-block .avatar {
          width: 40px !important;
          height: 40px !important;
          border-radius: 50% !important;
          background: #4f6f52 !important;
          color: #fff !important;
          font-weight: 700 !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .profile-info {
          display: flex !important;
          flex-direction: column !important;
          line-height: 1.2 !important;
        }
        .profile-info strong {
          font-size: 14px !important;
          color: #1f2937 !important;
        }
        .profile-info span {
          font-size: 12px !important;
          color: #6b7280 !important;
        }
      `}</style>

      <header className="top-header">
        <div className="header-left">
          <span className="portal-label">CUSTOMER PORTAL</span>
          <h1>EduStore Connect AI</h1>
        </div>

        {user && (
          <div className="header-right">
            <div className="notification-wrapper">
              <button
                className="bell-btn"
                onClick={() => setOpen((v) => !v)}
                aria-label="Notifications"
              >
                🔔
                {hasUnread && <span className="notif-dot" />}
              </button>

              {open && (
                <div className="notif-dropdown">
                  <div className="notif-header">
                    <strong>Notifications</strong>
                    <button className="mark-read-btn" onClick={markAllAsRead}>
                      Mark all as read
                    </button>
                  </div>
                  <div className="notif-list">
                    {notifs.length === 0 ? (
                      <div className="notif-empty">No notifications yet.</div>
                    ) : (
                      notifs.map((n) => (
                        <div
                          key={n.id}
                          className={`notif-item ${n.read ? '' : 'unread'}`}
                        >
                          <div>{n.message}</div>
                          <div className="notif-time">{n.time}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="profile-block">
              <div className="avatar">{userName.charAt(0).toUpperCase()}</div>
              <div className="profile-info">
                <strong>{userName}</strong>
                <span>{accountType}</span>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}