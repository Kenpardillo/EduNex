import { useEffect, useState } from 'react';
import {
  fetchAdminOverview,
  fetchAdminSellerApplications,
  fetchAdminStores,
  fetchAdminUsers,
  reviewSellerApplication,
} from '../services/api';

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [applications, setApplications] = useState([]);
  const [decisionNotes, setDecisionNotes] = useState({});
  const [reviewingId, setReviewingId] = useState(null);
  const [applicationError, setApplicationError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [overviewData, userData, storeData, applicationData] = await Promise.all([
          fetchAdminOverview(),
          fetchAdminUsers(),
          fetchAdminStores(),
          fetchAdminSellerApplications(),
        ]);

        setOverview(overviewData);
        setUsers(userData);
        setStores(storeData);
        setApplications(applicationData);
      } catch (err) {
        setError(err.message || 'Failed to load admin data. Are you logged in as admin?');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  async function handleReview(applicationId, status) {
    setReviewingId(applicationId);
    setApplicationError('');
    try {
      await reviewSellerApplication(
        applicationId,
        status,
        decisionNotes[applicationId] || ''
      );
      setApplications(await fetchAdminSellerApplications());
    } catch (err) {
      setApplicationError(err.message || 'Unable to review this application.');
    } finally {
      setReviewingId(null);
    }
  }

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

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">Seller Applications</h2>
            <p className="mt-1 text-sm opacity-70">Review store requests and decide whether to approve them.</p>
          </div>
          <span className="badge badge-secondary">
            {applications.filter((application) => application.status === 'pending').length} pending
          </span>
        </div>
        {applicationError && <div className="alert alert-error mt-4"><span>{applicationError}</span></div>}
        {applications.length === 0 ? (
          <div className="mt-4 rounded-box bg-base-100 p-6 text-sm opacity-70 shadow">
            There are no seller applications yet.
          </div>
        ) : (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {applications.map((application) => (
              <article key={application.application_id} className="rounded-box border border-base-300 bg-base-100 p-5 shadow">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold">{application.store_name}</h3>
                    <p className="text-sm opacity-70">
                      {application.applicant_name} · {application.applicant_email}
                    </p>
                  </div>
                  <span className={`badge ${application.status === 'pending' ? 'badge-warning' : application.status === 'approved' ? 'badge-success' : 'badge-error'}`}>
                    {application.status}
                  </span>
                </div>
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <div><dt className="font-semibold">Address</dt><dd className="opacity-75">{application.address}, {application.city}</dd></div>
                  <div><dt className="font-semibold">Contact</dt><dd className="opacity-75">{application.contact_number || 'Not provided'}</dd></div>
                  <div className="sm:col-span-2"><dt className="font-semibold">Description</dt><dd className="opacity-75">{application.description || 'Not provided'}</dd></div>
                  {application.decision_note && (
                    <div className="sm:col-span-2"><dt className="font-semibold">Decision note</dt><dd className="opacity-75">{application.decision_note}</dd></div>
                  )}
                </dl>
                {application.status === 'pending' && (
                  <div className="mt-4">
                    <label className="text-sm font-semibold">
                      Decision note (optional)
                      <textarea
                        className="textarea textarea-bordered mt-2 w-full"
                        maxLength={2000}
                        rows={2}
                        value={decisionNotes[application.application_id] || ''}
                        onChange={(event) => setDecisionNotes({
                          ...decisionNotes,
                          [application.application_id]: event.target.value,
                        })}
                      />
                    </label>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        className="btn btn-success btn-sm"
                        disabled={reviewingId === application.application_id}
                        onClick={() => handleReview(application.application_id, 'approved')}
                      >
                        {reviewingId === application.application_id ? 'Saving...' : 'Approve'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-error btn-outline btn-sm"
                        disabled={reviewingId === application.application_id}
                        onClick={() => handleReview(application.application_id, 'rejected')}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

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