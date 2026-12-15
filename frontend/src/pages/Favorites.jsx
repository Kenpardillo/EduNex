import { Link } from 'react-router-dom';
import CustomerLayout from '../components/CustomerLayout';
import { useFavorites } from '../context/FavoritesContext';

export default function Favorites() {
  const { favorites, toggleFavorite } = useFavorites();

  return (
    <CustomerLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#26332A]">My Favorites</h1>
        <p className="text-[#6E756D] text-sm mt-1">
          Saved school supplies you want to compare later.
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="bg-white border border-[#E6E3D8] rounded-xl p-10 text-center text-[#6E756D]">
          No favorites yet. Click the 🤍 heart on any product to save it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((product) => {
            const id = product.product_id || product.id;
            return (
              <div
                key={id}
                className="relative bg-white border border-[#E6E3D8] rounded-xl p-6 shadow-sm flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#F5F3EC] flex items-center justify-center text-lg"
                  title="Remove from Favorites"
                >
                  ❤️
                </button>

                <div>
                  <h3 className="text-lg font-bold text-[#26332A] pr-8">
                    {product.product_name || product.name}
                  </h3>
                  <p className="text-sm text-[#6E756D] mt-1">
                    {product.category_name || 'School Supplies'}
                  </p>
                  <p className="text-sm font-bold text-[#26332A] mt-3">
                    ₱{Number(product.lowest_price || product.price || 0).toFixed(2)}
                  </p>
                </div>

                <Link
                  to={`/products/${id}`}
                  className="mt-4 inline-flex items-center justify-center w-fit px-4 h-9 text-xs font-bold rounded-lg bg-[#E8412C] hover:bg-[#CC3F31] text-white transition"
                >
                  Compare Prices
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </CustomerLayout>
  );
}