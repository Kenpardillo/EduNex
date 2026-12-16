// frontend/src/context/FavoritesContext.jsx

import { createContext, useContext, useState, useEffect } from 'react';
import { pushNotification } from '../services/notifications';

const FavoritesContext = createContext();
const FAV_KEY   = 'edustore_favorites';
const PRICE_KEY = 'edustore_last_prices';

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const addFavorite = (product) => {
    if (!product) return;

    const id = product.id ?? product.name;
    const name = product.name;
    const price = Number(product.lowestPrice ?? product.price ?? 0);

    if (favorites.some((f) => (f.id ?? f.name) === id)) return;

    setFavorites((prev) => [...prev, { ...product, id }]);

    const prices = JSON.parse(localStorage.getItem(PRICE_KEY)) || {};
    prices[name] = price;
    localStorage.setItem(PRICE_KEY, JSON.stringify(prices));

    pushNotification(
      `Added "${name}" to favorites. We'll notify you when its price updates!`,
      'favorite'
    );
  };

  const removeFavorite = (idOrName) => {
    setFavorites((prev) =>
      prev.filter((f) => (f.id ?? f.name) !== idOrName && f.name !== idOrName)
    );
  };

  const isFavorite = (idOrName) =>
    favorites.some((f) => (f.id ?? f.name) === idOrName || f.name === idOrName);

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        addFavorite,
        removeFavorite,
        isFavorite,
        count: favorites.length,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);