/*import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';
import { saveSession } from '../services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await loginUser(email, password);
      saveSession(result);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Login</h1>
          <p className="text-sm opacity-70">Demo accounts only. Fictional data.</p>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
            <label className="form-control w-full">
              <span className="label-text mb-1">Email</span>
              <input
                type="email"
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-1">Password</span>
              <input
                type="password"
                className="input input-bordered w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            {error && (
              <div className="alert alert-error text-sm">
                <span>{error}</span>
              </div>
            )}

            <button className="btn btn-primary mt-2" type="submit" disabled={loading}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="mt-4 text-sm">
            No account yet?{' '}
            <Link to="/register" className="link link-primary">Register as a customer</Link>
          </p>

          <div className="mt-4 text-xs opacity-70">
            <p className="font-bold">Local demo logins (password for all): EduStore123!</p>
            <p>Admin: admin@edustore.local</p>
            <p>Sellers: seller1@ to seller4@ edustore.local</p>
          </div>
        </div>
      </div>
    </main>
  );
}*/

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../services/api';
import { saveSession } from '../services/auth';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await loginUser(email, password);
      saveSession(result);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F3F8F7] flex items-center justify-center p-4 md:p-8">

      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-2">

        {/* LEFT SIDE - BRANDING */}
        <section className="hidden md:flex flex-col justify-between bg-gradient-to-br from-[#087F8C] to-[#13A89E] text-white p-12">

          <div>
            <h1 className="text-4xl font-extrabold tracking-wide">
              EduStore
              <span className="text-[#B9F3E8]"> Connect AI</span>
            </h1>
            <p className="text-sm text-white/80 mt-2">
              Smart Shopping Starts with Smart Searching.
            </p>
          </div>

          <div className="my-12">
            <div className="text-7xl mb-8">🎓 📚</div>

            <h2 className="text-4xl font-bold leading-tight">
              Find the Best School Supplies Near You.
            </h2>

            <p className="mt-5 text-white/85 leading-relaxed">
              Discover nearby school supply stores, compare product
              prices, and find affordable supplies with EduStore Connect AI.
            </p>

            <div className="mt-8 space-y-4 text-sm">
              <p>✓ Discover local school supply stores</p>
              <p>✓ Compare prices easily</p>
              <p>✓ Check product availability</p>
              <p>✓ Make smarter shopping decisions</p>
            </div>
          </div>

          <p className="text-xs text-white/70">
            © 2026 EduStore Connect AI. All rights reserved.
          </p>

        </section>

        {/* RIGHT SIDE - LOGIN FORM */}
        <section className="p-7 sm:p-10 md:p-14 flex flex-col justify-center">

          <div className="mb-8">
            <div className="md:hidden mb-8">
              <h1 className="text-2xl font-extrabold text-[#087F8C]">
                EduStore Connect AI
              </h1>
            </div>

            <span className="text-3xl font-semibold text-[#13A89E] uppercase tracking-widest">
              Welcome!
            </span>

            <h2 className="text-2xl font-bold text-gray-800 mt-2">
              Login
            </h2>

            <p className="text-gray-500 mt-2 text-sm">
              Enter your credentials to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* EMAIL */}
            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                placeholder="example@email.com"
                className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:border-[#13A89E] focus:ring-2 focus:ring-[#13A89E]/20 transition"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* PASSWORD */}
            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="w-full h-12 px-4 pr-16 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:border-[#13A89E] focus:ring-2 focus:ring-[#13A89E]/20 transition"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#087F8C]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 rounded-xl p-3 text-sm">
                {error}
              </div>
            )}

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#087F8C] hover:bg-[#066873] text-white font-bold shadow-lg shadow-[#087F8C]/20 transition disabled:opacity-60"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

          </form>

          {/* REGISTER */}
          <p className="text-center text-sm text-gray-500 mt-7">
            No account yet?{' '}
            <Link
              to="/register"
              className="font-bold text-[#087F8C] hover:underline"
            >
              Register as a customer
            </Link>
          </p>

        </section>
      </div>
    </main>
  );
}
