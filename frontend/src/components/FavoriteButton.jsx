import { Heart } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { getProductImage } from '../utils/productImage';

export default function FavoriteButton({ product }) {
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const name = product?.product_name || product?.name || '';
  const id = product?.product_id ?? product?.id ?? name;
  const favoriteById = isFavorite(id);
  const favorite = favoriteById || isFavorite(name);

  function toggleFavorite(event) {
    event.preventDefault();
    event.stopPropagation();

    if (favorite) {
      removeFavorite(favoriteById ? id : name);
      return;
    }

    const price = Number(
      product?.lowest_price ?? product?.lowestPrice ?? product?.price ?? 0
    );
    addFavorite({
      id,
      name,
      price,
      lowestPrice: price,
      image_url: getProductImage(product),
      category: product?.category_name || product?.category || '',
    });
  }

  return (
    <button
      type="button"
      className="favorite-button"
      aria-label={favorite ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      aria-pressed={favorite}
      onClick={toggleFavorite}
    >
      <Heart size={18} fill={favorite ? 'currentColor' : 'none'} />
    </button>
  );
}
