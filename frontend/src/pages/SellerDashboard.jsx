import { useEffect, useState } from 'react';
import { fetchMyStore, updateListing } from '../services/api';

function formatPrice(value) {
  return `₱${Number(value).toFixed(2)}`;
}

export default function SellerDashboard() {
  const [data, setData] = useState(null);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [savingId, setSavingId] = useState(null);

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const result = await fetchMyStore();
      setData(result);
      setRows(
        result.listings.map((item) => ({
          listing_id: item.listing_id,
          product_id: item.product_id,
          product_name: item.product_name,
          category_name: item.category_name,
          price: String(Number(item.price).toFixed(2)),
          stock_quantity: String(item.stock_quantity),
          is_available: Boolean(item.is_available) && item.stock_quantity > 0,
        }))
      );
    } catch (err) {
      setError(err.message || 'Failed to load your store.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleChange(listingId, field, value) {
    setRows((prev) =>
      prev.map((row) =>
        row.listing_id === listingId ? { ...row, [field]: value } : row
      )
    );
  }

  async function handleSave(row) {
    setSavingId(row.listing_id);
    setMessage('');
    setError('');

    try {
      await updateListing(row.listing_id, {
        price: row.price,
        stockQuantity: row.stock_quantity,
        isAvailable: row.is_available,
      });
      setMessage(`Saved changes for ${row.product_name}.`);
    } catch (err) {
      setError(err.message || 'Failed to save.');
    } finally {
      setSavingId(null);
    }
  }

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10">Loading your store...</main>;
  }

  if (error && !data) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="alert alert-error"><span>{error}</span></div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Seller Dashboard</h1>
      <p className="mt-1 opacity-70">{data.store.store_name} · {data.store.address}</p>

      {message && <div className="alert alert-success mt-4"><span>{message}</span></div>}
      {error && <div className="alert alert-error mt-4"><span>{error}</span></div>}

      <div className="overflow-x-auto bg-base-100 shadow rounded-box mt-6">
        <table className="table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price (₱)</th>
              <th>Stock</th>
              <th>In Stock / Listed</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.listing_id}>
                <td className="font-medium">{row.product_name}</td>
                <td className="text-sm opacity-70">{row.category_name || '-'}</td>
                <td>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    className="input input-bordered input-sm w-28"
                    value={row.price}
                    onChange={(e) => handleChange(row.listing_id, 'price', e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="input input-bordered input-sm w-24"
                    value={row.stock_quantity}
                    onChange={(e) => handleChange(row.listing_id, 'stock_quantity', e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="checkbox"
                    className="checkbox checkbox-primary"
                    checked={row.is_available}
                    onChange={(e) => handleChange(row.listing_id, 'is_available', e.target.checked)}
                  />
                </td>
                <td>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleSave(row)}
                    disabled={savingId === row.listing_id}
                  >
                    {savingId === row.listing_id ? 'Saving...' : 'Save'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm opacity-70">
        Current lowest total listings: {rows.length}. Changes here appear immediately in customer price comparison.
      </p>
    </main>
  );
}