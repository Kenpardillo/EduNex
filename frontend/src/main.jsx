// frontend/src/main.jsx

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import './index.css';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      {clientId ? (
        <GoogleOAuthProvider clientId={clientId}>
          <FavoritesProvider>
            <App />
          </FavoritesProvider>
        </GoogleOAuthProvider>
      ) : (
        <FavoritesProvider>
          <App />
        </FavoritesProvider>
      )}
    </BrowserRouter>
  </StrictMode>
);