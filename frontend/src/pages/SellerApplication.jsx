import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock3, Store } from 'lucide-react';
import Navbar from '../components/Navbar';
import {
  fetchMySellerApplication,
  submitSellerApplication,
} from '../services/api';
import { refreshStoredSession } from '../services/auth';

const initialForm = {
  storeName: '',
  address: '',
  city: 'Digos City',
  contactNumber: '',
  description: '',
};

export default function SellerApplication() {
  const location = useLocation();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadApplication = useCallback(async () => {
    const result = await fetchMySellerApplication();
    if (result.session) refreshStoredSession(result.session);
    setData(result);
  }, []);

  useEffect(() => {
    let active = true;
    fetchMySellerApplication()
      .then((result) => {
        if (active) {
          if (result.session) refreshStoredSession(result.session);
          setData(result);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load your seller application.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const application = data?.application;
  const hasStore = (data?.stores || []).length > 0;
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await submitSellerApplication(form);
      await loadApplication();
      setForm(initialForm);
    } catch (err) {
      setError(err.message || 'Unable to submit your application.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-[#F5F4FC] px-4 pb-12 pt-24 text-[#17134B]">
        <section className="mx-auto max-w-3xl rounded-3xl border border-[#DDD7F5] bg-white p-6 shadow-xl shadow-indigo-100/50 sm:p-10">
          <Link to="/" className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600">
            <ArrowLeft size={16} /> Back to EduStore
          </Link>

          <div className="mb-8 flex items-start gap-4">
            <span className="rounded-2xl bg-indigo-50 p-3 text-indigo-600">
              <Store size={25} />
            </span>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">Sell on EduStore</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Submit your store details for admin review. Your account remains a customer account until your application is approved.
              </p>
            </div>
          </div>

          {location.state?.sellerAccessDenied && (
            <div className="mb-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-900" role="status">
              Your account is not registered as a seller yet. Submit an application below and wait for an admin to review it.
            </div>
          )}

          {loading ? (
            <p className="py-8 text-center text-slate-500">Loading application status...</p>
          ) : error && !data ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
              {error}
            </div>
          ) : hasStore ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-3 font-semibold text-emerald-800">
                <CheckCircle2 size={21} /> Your store is registered.
              </div>
              <ul className="mt-3 space-y-1 text-sm text-emerald-900">
                {data.stores.map((store) => <li key={store.store_id}>{store.store_name}</li>)}
              </ul>
              <Link to="/dashboard/seller" className="mt-5 inline-flex rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                Open seller dashboard
              </Link>
            </div>
          ) : application?.status === 'pending' ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <div className="flex items-center gap-3 font-semibold text-amber-900">
                <Clock3 size={21} /> Application awaiting admin review
              </div>
              <p className="mt-3 text-sm text-amber-900">
                Your application for <strong>{application.store_name}</strong> was submitted on{' '}
                {new Date(application.created_at).toLocaleDateString()}.
              </p>
            </div>
          ) : application?.status === 'approved' ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-center gap-3 font-semibold text-emerald-800">
                <CheckCircle2 size={21} /> Your seller application was approved.
              </div>
              <p className="mt-3 text-sm text-emerald-900">
                Your store is being provisioned. If it does not appear yet, refresh this page in a moment.
              </p>
            </div>
          ) : (
            <>
              {application?.status === 'rejected' && (
                <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
                  <strong>Your previous application was not approved.</strong>
                  {application.decision_note && <p className="mt-2">{application.decision_note}</p>}
                  <p className="mt-2">You can update your details and apply again.</p>
                </div>
              )}
              {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</div>}
              <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  Store name *
                  <input
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F1EFFB] px-4 py-3 font-normal outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    maxLength={150}
                    required
                    value={form.storeName}
                    onChange={(event) => setForm({ ...form, storeName: event.target.value })}
                  />
                </label>
                <label className="text-sm font-semibold">
                  City *
                  <input
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F1EFFB] px-4 py-3 font-normal outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    maxLength={100}
                    required
                    value={form.city}
                    onChange={(event) => setForm({ ...form, city: event.target.value })}
                  />
                </label>
                <label className="text-sm font-semibold sm:col-span-2">
                  Store address *
                  <input
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F1EFFB] px-4 py-3 font-normal outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    maxLength={255}
                    required
                    value={form.address}
                    onChange={(event) => setForm({ ...form, address: event.target.value })}
                  />
                </label>
                <label className="text-sm font-semibold">
                  Contact number
                  <input
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F1EFFB] px-4 py-3 font-normal outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    maxLength={20}
                    value={form.contactNumber}
                    onChange={(event) => setForm({ ...form, contactNumber: event.target.value })}
                  />
                </label>
                <label className="text-sm font-semibold sm:col-span-2">
                  Store description
                  <textarea
                    className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 bg-[#F1EFFB] px-4 py-3 font-normal outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                    value={form.description}
                    onChange={(event) => setForm({ ...form, description: event.target.value })}
                  />
                </label>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60 sm:col-span-2"
                >
                  {submitting ? 'Submitting application...' : 'Submit seller application'}
                </button>
              </form>
            </>
          )}
          <p className="mt-8 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
            Already an admin?{' '}
            <Link
              to="/login"
              state={{ adminIntent: true }}
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in as admin
            </Link>
          </p>
        </section>
      </main>
    </>
  );
}
