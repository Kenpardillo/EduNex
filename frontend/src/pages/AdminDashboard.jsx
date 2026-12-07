import { useEffect, useState } from 'react';
import { fetchAdminOverview, fetchAdminStores, fetchAdminUsers } from '../services/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [overviewData, userData, storeData] = await Promise.all([
          fetchAdminOverview(),
          fetchAdminUsers(),
          fetchAdminStores(),
        ]);

        setOverview(overviewData);
        setUsers(userData);
        setStores(storeData);
      } catch (err) {
        setError(err.message || 'Failed to load admin data. Are you logged in as admin?');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10">Loading admin data...</main>;
  }

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="alert alert-error"><span>{error}</span></div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p className="mt-1 text-sm opacity-70">Platform oversight — fictional data only.</p>

      <div className="stats stats-vertical lg:stats-horizontal shadow bg-base-100 mt-6 w-full">
        <div className="stat">
          <div className="stat-title">Users</div>
          <div className="stat-value text-primary">{overview.users}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Stores</div>
          <div className="stat-value text-secondary">{overview.stores}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Products</div>
          <div className="stat-value">{overview.products}</div>
        </div>
        <div className="stat">
          <div className="stat-title">Listings</div>
          <div className="stat-value">{overview.listings}</div>
        </div>
      </div>

      <h2 className="mt-10 text-2xl font-bold">All Users</h2>
      <div className="overflow-x-auto bg-base-100 shadow rounded-box mt-4">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Phone</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.user_id}>
                <td>{user.full_name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={`badge badge-${user.role === 'admin' ? 'error' : user.role === 'seller' ? 'warning' : 'ghost'}`}>
                    {user.role}
                  </span>
                </td>
                <td>{user.phone || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 text-2xl font-bold">All Stores</h2>
      <div className="overflow-x-auto bg-base-100 shadow rounded-box mt-4">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>Store</th>
              <th>Owner</th>
              <th>Owner Email</th>
              <th>Listings</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.store_id}>
                <td>{store.store_name}</td>
                <td>{store.owner_name}</td>
                <td>{store.owner_email}</td>
                <td>{store.product_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}