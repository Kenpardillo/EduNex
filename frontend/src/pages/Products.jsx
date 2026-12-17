import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Package } from 'lucide-react';
import { fetchProducts, fetchCategories } from '../services/api';
import FavoriteButton from '../components/FavoriteButton';
import ProductImage from '../components/ProductImage';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [data, cats] = await Promise.all([
          fetchProducts(search, categoryId),
          fetchCategories()
        ]);
        setProducts(data || []);
        setCategories(cats || []);
      } catch (e) {
        setProducts([]);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [search, categoryId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F4FC] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-cyber border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400 font-mono text-sm">Loading school supplies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4FC] text-[#17134B] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-10">
          <div>
            <h1 className="font-space text-3xl font-bold mb-2">All Products</h1>
            <p className="text-gray-400">Compare prices across Digos City stores</p>
          </div>
          <div className="relative w-full sm:w-96">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="text"
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F1EFFB] border border-border text-[#17134B] focus:ring-2 focus:ring-cyber outline-none transition-all"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setCategoryId('')}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${!categoryId ? 'bg-cyber text-white' : 'bg-surface border border-border text-gray-300 hover:bg-cyber/20'}`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.category_id}
              onClick={() => setCategoryId(cat.category_id)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${categoryId === cat.category_id ? 'bg-cyber text-white' : 'bg-surface border border-border text-gray-300 hover:bg-cyber/20'}`}
            >
              {cat.category_name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.length === 0 ? (
            <div className="col-span-full text-center py-20">
              <Package size={64} className="mx-auto mb-4 text-gray-600" />
              <h3 className="text-xl font-bold mb-2">No products found</h3>
              <p className="text-gray-400">Try adjusting your search or category filter.</p>
              <Link to="/products" className="btn-cyber text-sm px-6 py-2 mt-4 inline-block">Reset Filters</Link>
            </div>
          ) : (
            products.map((p) => (
              <div key={p.product_id} className="glass rounded-2xl p-5 hover:border-cyber/50 transition-all flex flex-col h-full relative">
                <FavoriteButton product={p} />
                <div className="h-36 flex items-center justify-center bg-[#FAF9FF] rounded-xl mb-4 overflow-hidden">
                  <ProductImage product={p} alt={p.product_name} className="w-full h-full object-contain" />
                </div>
                <span className="text-xs font-mono text-indigo mb-2 block">{p.category_name || 'General'}</span>
                <h3 className="font-medium text-[#17134B] mb-2 line-clamp-2">{p.product_name}</h3>
                <div className="mt-auto pt-4 border-t border-border/50">
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-xl font-bold text-cyber price-mono">₱{Number(p.lowest_price || 0).toFixed(2)}</span>
                    {p.store_count > 0 && (
                      <span className="text-xs text-gray-500">from {p.store_count} stores</span>
                    )}
                  </div>
                  <Link to={`/products/${p.product_id}`} className="w-full btn-cyber text-sm py-2.5 rounded-lg text-center">
                    View Prices
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}