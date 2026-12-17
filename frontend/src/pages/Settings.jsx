import { useState } from 'react';
import { changePassword } from '../services/api';
import { getStoredUser, logout } from '../services/auth';

const cardStyle = {
  background: '#FFFFFF',
  border: '1px solid #DDD7F5',
  borderRadius: '16px',
  padding: '24px',
  marginBottom: '24px',
  boxShadow: '0 1px 3px rgba(23,19,75,0.06)',
};

const rowStyle = {
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '14px 0',
  border: 0,
  borderBottom: '1px solid #DDD7F5',
  background: 'transparent',
  color: '#17134B',
  cursor: 'pointer',
  textAlign: 'left',
  fontSize: '14px',
};

const inputStyle = {
  width: '100%',
  padding: '11px 12px',
  border: '1px solid #DDD7F5',
  borderRadius: '10px',
  background: '#F1EFFB',
  color: '#17134B',
  outlineColor: '#8174E8',
};

export default function Settings() {
  const [activePanel, setActivePanel] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    () => localStorage.getItem('edustore_notifications_enabled') !== 'false'
  );
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);
  const user = getStoredUser();
  const sessionIsPersistent = Boolean(localStorage.getItem('edustore_user'));

  const togglePanel = (panel) => {
    setActivePanel((current) => current === panel ? '' : panel);
    setPasswordMessage('');
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPasswordMessage('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMessage('The new passwords do not match.');
      return;
    }

    setPasswordBusy(true);
    try {
      const result = await changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswordMessage(result.message || 'Password updated successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      setPasswordMessage(error.message || 'Could not update your password.');
    } finally {
      setPasswordBusy(false);
    }
  };

  const toggleNotifications = () => {
    const enabled = !notificationsEnabled;
    setNotificationsEnabled(enabled);
    localStorage.setItem('edustore_notifications_enabled', String(enabled));
  };

  const rows = [
    { key: 'password', label: 'Change Password' },
    { key: 'privacy', label: 'Privacy Preferences' },
    { key: 'sessions', label: 'Active Sessions' },
  ];

  const helpRows = [
    { key: 'faq', label: 'Frequently Asked Questions' },
    { key: 'support', label: 'Contact Support' },
    { key: 'about', label: 'About EduStore Connect AI' },
  ];

  const renderPanel = (panel) => {
    if (activePanel !== panel) return null;

    if (panel === 'password') {
      return (
        <form onSubmit={handlePasswordChange} style={{ padding: '16px 0 4px', display: 'grid', gap: '12px' }}>
          <label style={{ display: 'grid', gap: '6px', color: '#17134B', fontSize: '13px' }}>
            Current password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={passwords.currentPassword}
              onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
              style={inputStyle}
            />
          </label>
          <label style={{ display: 'grid', gap: '6px', color: '#17134B', fontSize: '13px' }}>
            New password
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={passwords.newPassword}
              onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
              style={inputStyle}
            />
          </label>
          <label style={{ display: 'grid', gap: '6px', color: '#17134B', fontSize: '13px' }}>
            Confirm new password
            <input
              type="password"
              autoComplete="new-password"
              minLength={6}
              required
              value={passwords.confirmPassword}
              onChange={(event) => setPasswords({ ...passwords, confirmPassword: event.target.value })}
              style={inputStyle}
            />
          </label>
          {passwordMessage && <p role="status" style={{ margin: 0, color: '#716C8A', fontSize: '13px' }}>{passwordMessage}</p>}
          <button
            type="submit"
            disabled={passwordBusy}
            style={{
              justifySelf: 'start',
              padding: '10px 16px',
              border: 0,
              borderRadius: '10px',
              background: '#8174E8',
              color: '#FFFFFF',
              fontWeight: 700,
              cursor: passwordBusy ? 'wait' : 'pointer',
            }}
          >
            {passwordBusy ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      );
    }

    if (panel === 'privacy') {
      return (
        <div style={{ padding: '14px 0 2px', display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'center' }}>
          <div>
            <strong style={{ display: 'block', color: '#17134B', fontSize: '13px' }}>Price and sales alerts</strong>
            <span style={{ color: '#716C8A', fontSize: '12px' }}>
              Sign-in and sign-out activity will still be recorded in your notifications.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={notificationsEnabled}
            onClick={toggleNotifications}
            style={{
              minWidth: '70px',
              padding: '8px 12px',
              border: '1px solid #DDD7F5',
              borderRadius: '999px',
              background: notificationsEnabled ? '#8174E8' : '#F1EFFB',
              color: notificationsEnabled ? '#FFFFFF' : '#716C8A',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {notificationsEnabled ? 'On' : 'Off'}
          </button>
        </div>
      );
    }

    if (panel === 'sessions') {
      return (
        <div style={{ padding: '14px 0 2px', color: '#716C8A', fontSize: '13px', lineHeight: 1.7 }}>
          <strong style={{ display: 'block', color: '#17134B' }}>Current browser session</strong>
          <span>{user?.email || 'Signed-in account'} · {sessionIsPersistent ? 'Remembered on this device' : 'Ends when this browser session closes'}</span>
          <p style={{ margin: '6px 0 0' }}>EduStore currently tracks this signed-in session only; it does not manage or remotely revoke sessions on other devices.</p>
        </div>
      );
    }

    const helpContent = {
      faq: (
        <ul style={{ margin: '14px 0 2px', paddingLeft: '20px', color: '#716C8A', fontSize: '13px', lineHeight: 1.8 }}>
          <li>Use Find Products to compare current prices across local stores.</li>
          <li>Save a product with its heart button to receive price-change notifications.</li>
          <li>Seller and admin analytics are available only to approved accounts.</li>
        </ul>
      ),
      support: (
        <p style={{ margin: '14px 0 2px', color: '#716C8A', fontSize: '13px', lineHeight: 1.7 }}>
          For account, store, or listing help, contact your EduStore administrator. No support email address is configured in this app.
        </p>
      ),
      about: (
        <p style={{ margin: '14px 0 2px', color: '#716C8A', fontSize: '13px', lineHeight: 1.7 }}>
          EduStore Connect AI helps customers compare school-supply prices and gives approved sellers and administrators tools to monitor store activity.
        </p>
      ),
    };
    return helpContent[panel] || null;
  };

  const renderRows = (items) => items.map(({ key, label }, index) => (
    <div key={key} style={{ borderBottom: index === items.length - 1 ? 0 : '1px solid #DDD7F5' }}>
      <button
        type="button"
        aria-expanded={activePanel === key}
        onClick={() => togglePanel(key)}
        style={rowStyle}
      >
        <span>{label}</span>
        <span aria-hidden="true">{activePanel === key ? '⌄' : '›'}</span>
      </button>
      {renderPanel(key)}
    </div>
  ));

  return (
    <div style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>
      <h1 style={{ margin: '0 0 20px', color: '#17134B', fontSize: '28px', fontWeight: 800 }}>Settings</h1>

      <section style={cardStyle} aria-label="Account preferences">
        {renderRows(rows)}
      </section>

      <section style={cardStyle} aria-labelledby="settings-help-heading">
        <h2 id="settings-help-heading" style={{ margin: '0 0 12px', fontSize: '18px', color: '#17134B' }}>
          Help &amp; Support
        </h2>
        {renderRows(helpRows)}
      </section>

      <section style={{ ...cardStyle, marginBottom: 0 }} aria-labelledby="settings-account-actions">
        <h2 id="settings-account-actions" style={{ margin: '0 0 16px', fontSize: '18px', color: '#17134B' }}>
          Account Actions
        </h2>
        <button
          type="button"
          onClick={logout}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            background: '#E9E6FA',
            border: '1px solid #DDD7F5',
            borderRadius: '12px',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <span>
            <strong style={{ display: 'block', color: '#8174E8', fontSize: '15px' }}>Log Out</strong>
            <span style={{ display: 'block', color: '#716C8A', fontSize: '13px', marginTop: '2px' }}>
              Sign out of your account securely.
            </span>
          </span>
          <span aria-hidden="true" style={{ color: '#8174E8', fontSize: '18px' }}>›</span>
        </button>
      </section>
    </div>
  );
}
