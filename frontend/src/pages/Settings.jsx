// frontend/src/pages/Settings.jsx

import { logout } from '../services/auth';

export default function Settings() {
  const handleLogout = (e) => {
    e.preventDefault();
    e.stopPropagation();
    logout();
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>
      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              borderBottom: '1px solid #f0eee6',
              cursor: 'pointer',
            }}
          >
            <span>Change Password</span>
            <span>›</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              borderBottom: '1px solid #f0eee6',
              cursor: 'pointer',
            }}
          >
            <span>Privacy Preferences</span>
            <span>›</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              cursor: 'pointer',
            }}
          >
            <span>Active Sessions</span>
            <span>›</span>
          </div>
        </div>
      </div>

      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '24px',
          marginBottom: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: '18px', color: '#1f2937' }}>
          ❓ Help & Support
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              borderBottom: '1px solid #f0eee6',
              cursor: 'pointer',
            }}
          >
            <span>Frequently Asked Questions</span>
            <span>›</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              borderBottom: '1px solid #f0eee6',
              cursor: 'pointer',
            }}
          >
            <span>Contact Support</span>
            <span>›</span>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              cursor: 'pointer',
            }}
          >
            <span>About EduStore Connect AI</span>
            <span>›</span>
          </div>
        </div>
      </div>

      <div
        style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        }}
      >
        <h3 style={{ margin: '0 0 16px', fontSize: '18px', color: '#1f2937' }}>
          Account Actions
        </h3>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px 20px',
            background: '#FDECEA',
            border: '1px solid #F5C2C0',
            borderRadius: '12px',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div>
            <div style={{ color: '#D93025', fontWeight: 700, fontSize: '15px' }}>
              Log Out
            </div>
            <div style={{ color: '#B85450', fontSize: '13px', marginTop: '2px' }}>
              Sign out of your account securely.
            </div>
          </div>
          <span style={{ color: '#D93025', fontSize: '18px' }}>›</span>
        </button>
      </div>
    </div>
  );
}