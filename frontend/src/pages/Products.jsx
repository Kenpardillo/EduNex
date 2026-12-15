import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../components/CustomerLayout';
import { useFavorites } from '../context/FavoritesContext';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { toggleFavorite, isFavorite } = useFavorites();

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError('');
        const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';

        const [prodRes, catRes] = await Promise.all([
          fetch(`${apiUrl}/api/products`),
          fetch(`${apiUrl}/api/categories`),
        ]);

        const prodData = await prodRes.json();
        const catData = await catRes.json();

        const prodList = Array.isArray(prodData)
          ? prodData
          : prodData.products || prodData.data || [];

        const catList = Array.isArray(catData)
          ? catData
          : catData.categories || catData.data || [];

        setProducts(prodList);
        setCategories(catList);
      } catch (err) {
        console.error('Failed to load products:', err);
        setError('Could not load products. Make sure backend is running.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filtered = products.filter((p) => {
    const matchesSearch = (p.name || p.product_name || '')
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesCategory =
      !categoryId ||
      String(p.category_id || p.categoryId || p.category?.id) === String(categoryId);
    return matchesSearch && matchesCategory;
  });

  return (
    <CustomerLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-[#26332A]">Products</h1>
        <p className="text-[#6E756D] text-sm mt-1">
          Search a product, then compare its prices across stores.
        </p>
      </div>

      <div className="flex flex-row items-center gap-3 mb-8 w-full">
        <input
          type="text"
          placeholder="Search product name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 h-11 px-4 text-sm rounded-lg border border-[#E6E3D8] bg-[#F5F3EC] text-[#26332A] focus:outline-none focus:border-[#6B8F71] focus:bg-white transition"
        />

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="h-11 px-4 text-sm rounded-lg border border-[#E6E3D8] bg-[#F5F3EC] text-[#26332A] focus:outline-none focus:border-[#6B8F71] focus:bg-white w-48 shrink-0"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.category_id || cat.id} value={cat.category_id || cat.id}>
              {cat.category_name || cat.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="h-11 px-6 text-sm font-bold rounded-lg bg-[#E8412C] hover:bg-[#CC3F31] text-white transition shrink-0"
        >
          Search
        </button>
      </div>

      {error && (
        <div className="mb-6 bg-[#E8412C]/10 border border-[#E8412C]/30 text-[#C83220] rounded-xl p-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-[#6E756D] text-sm">Loading products...</p>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E6E3D8] rounded-xl p-10 text-center text-[#6E756D]">
          No products found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const id = product.product_id || product.id;
            const favorited = isFavorite(id);

            return (
              <div
                key={id}
                className="relative bg-[#FCFBF9] border border-[#E6E3D8] rounded-xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#6B8F71] transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <button
                  type="button"
                  onClick={() => toggleFavorite(product)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white border border-[#E6E3D8] flex items-center justify-center text-lg hover:scale-110 transition"
                  title={favorited ? 'Remove from Favorites' : 'Add to Favorites'}
                >
                  {favorited ? '❤️' : '🤍'}
                </button>

                <div>
                  <h3 className="text-lg font-bold text-[#26332A] pr-8">
                    {product.product_name || product.name}
                  </h3>
                  <p className="text-sm text-[#6E756D] mt-1">
                    {product.store_name || 'EduBasic'} ·{' '}
                    {product.category_name || 'School Supplies'}
                  </p>
                  <p className="text-sm text-[#26332A] mt-3">
                    Lowest price:{' '}
                    <span className="font-bold text-[#26332A]">
                      ₱{Number(product.lowest_price || product.price || 0).toFixed(2)}
                    </span>
                  </p>
                  <p className="text-sm text-[#26332A] mt-1">
                    Total stock:{' '}
                    {product.total_stock ??
                      product.stock_quantity ??
                      product.stock ??
                      0}
                  </p>
                </div>

                <Link
                  to={`/products/${id}`}
                  className="mt-5 inline-flex items-center justify-center w-fit px-5 h-10 text-sm font-bold rounded-lg bg-[#E8412C] hover:bg-[#CC3F31] hover:scale-105 active:scale-95 text-white shadow-sm transition-all duration-200"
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