
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

import App from './App.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import './index.css';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

if (!clientId) {
  console.error(
    'Google OAuth Client ID is missing. Check frontend/.env'
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <GoogleOAuthProvider clientId={clientId || 'missing-client-id'}>
        <FavoritesProvider>
          <App />
        </FavoritesProvider>
      </GoogleOAuthProvider>
    </BrowserRouter>
  </StrictMode>
);
