import { createContext, useContext, useEffect, useState } from 'react';

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('edustore-favorites') || '[]');
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('edustore-favorites', JSON.stringify(favorites));
  }, [favorites]);

  function toggleFavorite(product) {
    setFavorites((prev) => {
      const exists = prev.some((p) => (p.product_id || p.id) === (product.product_id || product.id));
      if (exists) {
        return prev.filter((p) => (p.product_id || p.id) !== (product.product_id || product.id));
      }
      return [...prev, product];
    });
  }

  function isFavorite(productId) {
    return favorites.some((p) => (p.product_id || p.id) === productId);
  }

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}