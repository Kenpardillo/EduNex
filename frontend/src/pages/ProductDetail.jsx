import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Tag, Store, Package, Image, MapPin } from 'lucide-react';
import { fetchProductPrices } from '../services/api';
import FavoriteButton from '../components/FavoriteButton';
import ProductImage from '../components/ProductImage';

export default function ProductDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const result = await fetchProductPrices(Number(id));
        setData(result);
      } catch (e) {
        setData(null);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F4FC] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cyber border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F5F4FC] flex items-center justify-center p-6">
        <div className="glass rounded-2xl p-8 max-w-md text-center">
          <Package size={48} className="mx-auto mb-4 text-gray-600" />
          <h3 className="text-xl font-bold mb-2">Product Not Found</h3>
          <Link to="/products" className="btn-cyber text-sm px-6 py-2">Browse Products</Link>
        </div>
      </div>
    );
  }

  const { product, offers } = data;
  const available = offers.filter(o => o.is_available);
  const lowest = available.length > 0 ? available.sort((a, b) => a.price - b.price)[0] : offers[0];

  return (
    <div className="min-h-screen bg-[#F5F4FC] text-[#17134B] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-8 flex gap-2 text-xs text-gray-500 font-mono">
          <Link to="/products" className="hover:text-cyber">Products</Link>
          <span className="text-gray-600">/</span>
          <span className="text-[#17134B]">{product.product_name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Image Column */}
          <div className="lg:col-span-5">
            <div className="h-80 rounded-2xl bg-[#FAF9FF] border border-border flex items-center justify-center overflow-hidden mb-4 relative">
              <ProductImage product={product} alt={product.product_name} iconSize={80} className="w-full h-full object-contain" />
              <FavoriteButton product={product} />
            </div>
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-16 h-16 rounded-xl bg-gray-900/50 border border-border/50 flex items-center justify-center text-gray-500 text-xs cursor-pointer hover:border-cyber/50">
                  <Image size={16} className="mx-auto" />
                </div>
              ))}
            </div>
          </div>

          {/* Info Column */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-xs font-mono text-indigo uppercase tracking-wider">{product.category_name || 'General'}</span>
              <h1 className="font-space text-3xl font-bold mt-2">{product.product_name}</h1>
              <p className="text-gray-400 mt-2">{product.description || 'No description available.'}</p>
              <div className="flex items-baseline gap-4 mt-6">
                <span className="text-4xl font-bold text-cyber price-mono">₱{Number(product.lowest_price || 0).toFixed(2)}</span>
                <span className="text-xl font-mono text-gray-300">/ {product.unit || 'pc'}</span>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <Tag size={16} className="text-emerald" />
                <span className={`text-sm font-bold px-3 py-1 rounded-full border ${lowest?.is_available ? 'bg-emerald/10 text-emerald border-emerald/20' : 'bg-gray-800 text-gray-500 border-gray-700'}`}>
                  {lowest?.is_available ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
              {lowest && (
                <Link to={`/stores/${lowest.store_id}`} className="inline-flex items-center gap-2 text-indigo text-sm font-medium hover:text-cyber mt-3">
                  <MapPin size={14} /> View at {lowest.store_name}
                </Link>
              )}
            </div>

            {/* Price Comparison Table */}
            <section className="rounded-2xl glass p-6 border border-border">
              <h2 className="font-space text-xl font-bold mb-6 flex items-center gap-2">
                <Store size={20} className="text-cyber" /> Price Comparison by Store
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border/50 text-gray-400 text-xs font-mono uppercase tracking-wider">
                      <th className="pb-3 font-medium">Store</th>
                      <th className="pb-3 font-medium text-right">Price</th>
                      <th className="pb-3 font-medium text-right">Stock</th>
                      <th className="pb-3 font-medium text-right">Status</th>
                      <th className="pb-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {offers.map((offer) => {
                      const isLowest = lowest && offer.listing_id === lowest.listing_id;
                      return (
                        <tr key={offer.listing_id} className="group hover:bg-surface/30 transition-colors">
                          <td className="py-4 text-sm font-medium text-gray-200">{offer.store_name}</td>
                          <td className="py-4 text-right">
                            <span className={`font-mono font-bold ${isLowest ? 'text-emerald' : 'text-gray-300'}`}>
                              ₱{Number(offer.price).toFixed(2)}
                            </span>
                            {isLowest && (
                              <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald/20 text-emerald border border-emerald/30">
                                Lowest
                              </span>
                            )}
                          </td>
                          <td className="py-4 text-right font-mono text-sm">{offer.stock_quantity > 0 ? offer.stock_quantity : '0'}</td>
                          <td className="py-4 text-right">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold ${offer.is_available ? 'bg-emerald/10 text-emerald border border-emerald/20' : 'bg-gray-800 text-gray-500 border border-gray-700'}`}>
                              {offer.is_available ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <Link to={`/stores/${offer.store_id}`} className="text-indigo text-sm font-medium hover:text-cyber underline">View Store</Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Related Products */}
            <section className="rounded-2xl glass p-6 border border-border">
              <h2 className="font-space text-xl font-bold mb-6">Students Also Bought</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="glass p-4 rounded-xl text-center hover:border-cyber/50 transition-colors">
                    <Package size={32} className="mx-auto mb-3 text-gray-600" />
                    <h4 className="text-sm font-medium text-gray-200">Related Product</h4>
                    <p className="text-xs text-cyber price-mono font-bold">₱0.00</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}