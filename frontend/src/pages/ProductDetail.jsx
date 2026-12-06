import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchProductPrices } from '../services/api';

function formatPrice(value) {
  return `₱${Number(value).toFixed(2)}`;
}

export default function ProductDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProduct() {
      try {
        const result = await fetchProductPrices(id);
        setData(result);
      } catch (err) {
        setError(err.message || 'Failed to load product.');
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id]);

  if (loading) return <main className="mx-auto max-w-6xl px-4 py-10">Loading product...</main>;
  if (error || !data) return <main className="mx-auto max-w-6xl px-4 py-10"><div className="alert alert-error"><span>{error || 'Product not found.'}</span></div></main>;

  const { product, offers } = data;
  const lowestAvailable = offers.find((offer) => offer.is_available && offer.stock_quantity > 0);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link to="/products" className="btn btn-ghost btn-sm">← Back to products</Link>

      <div className="card bg-base-100 shadow mt-4">
        <div className="card-body">
          <h1 className="text-3xl font-bold">{product.product_name}</h1>
          <p className="opacity-70">{product.brand} · {product.category_name}</p>
          <p>{product.description}</p>
          {lowestAvailable && (
            <p className="mt-2">
              Lowest available price:{' '}
              <strong>{formatPrice(lowestAvailable.price)}</strong>{' '}
              at {lowestAvailable.store_name}
            </p>
          )}
        </div>
      </div>

      <h2 className="mt-8 text-2xl font-bold">Price Comparison</h2>

      {offers.length === 0 ? (
        <div className="alert mt-4"><span>No store listings yet for this product.</span></div>
      ) : (
        <div className="overflow-x-auto bg-base-100 shadow rounded-box mt-4">
          <table className="table">
            <thead>
              <tr>
                <th>Store</th>
                <th>Address</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => {
                const isLowest = lowestAvailable && offer.listing_id === lowestAvailable.listing_id;
                const available = offer.is_available && offer.stock_quantity > 0;

                return (
                  <tr key={offer.listing_id} className={isLowest ? 'bg-success/10' : ''}>
                    <td>
                      <Link className="link" to={`/stores/${offer.store_id}`}>
                        {offer.store_name}
                      </Link>
                      {isLowest && <span className="badge badge-success ml-2">Lowest</span>}
                    </td>
                    <td>{offer.address}, {offer.city}</td>
                    <td className="font-bold">{formatPrice(offer.price)}</td>
                    <td>{offer.stock_quantity}</td>
                    <td>
                      {available ? (
                        <span className="badge badge-success">Available</span>
                      ) : (
                        <span className="badge badge-error">Out of Stock</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}