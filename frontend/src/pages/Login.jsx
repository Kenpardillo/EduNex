import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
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
      const role = result?.user?.role || 'customer';
      navigate(role === 'admin' ? '/dashboard/admin' : role === 'seller' ? '/dashboard/seller' : '/dashboard/customer');
    } catch (err) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  }

  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async (codeResponse) => {
      setError('');
      setLoading(true);
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/google`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: codeResponse.code }),
          }
        );

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || 'Google login failed.');
        }

        const result = await res.json();
        saveSession(result);
        const role = result?.user?.role || 'customer';
        navigate(role === 'admin' ? '/dashboard/admin' : role === 'seller' ? '/dashboard/seller' : '/dashboard/customer');
      } catch (err) {
        setError(err.message || 'Google login failed.');
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setError('Google login was cancelled or failed.');
    },
  });

  return (
    <main className="min-h-[85vh] bg-[#EFECE3] flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-5xl bg-[#FCFBF9] rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2 border border-[#D6D1C4]">
        <section className="hidden md:flex flex-col justify-between bg-gradient-to-br from-[#6B8F71] to-[#55735A] text-[#FCFBF9] p-10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-wide">
              EduStore<span className="text-[#EAE6DA]"> Connect AI</span>
            </h1>
            <p className="text-sm text-[#FCFBF9]/85 mt-1.5">
              Smart Shopping Starts with Smart Searching.
            </p>
          </div>
          <div className="my-8">
            <div className="text-5xl mb-6">🎓 📚</div>
            <h2 className="text-3xl font-bold leading-tight">
              Find the Best School Supplies Near You.
            </h2>
            <p className="mt-4 text-sm text-[#FCFBF9]/90 leading-relaxed">
              Discover nearby school supply stores, compare product prices, and find affordable supplies with EduStore Connect AI.
            </p>
            <div className="mt-6 space-y-3 text-sm text-[#EAE6DA]">
              <p>✓ Discover local school supply stores</p>
              <p>✓ Compare prices easily</p>
              <p>✓ Check product availability</p>
              <p>✓ Make smarter shopping decisions</p>
            </div>
          </div>
          <p className="text-xs text-[#FCFBF9]/75">
            © 2026 EduStore Connect AI. All rights reserved.
          </p>
        </section>

        <section className="p-7 sm:p-10 flex flex-col justify-center bg-[#FCFBF9]">
          <div className="mb-6">
            <span className="text-sm font-bold text-[#55735A] uppercase tracking-widest">Welcome!</span>
            <h2 className="text-2xl font-bold text-[#26332A] mt-1.5">Login</h2>
            <p className="text-[#6E756D] mt-1.5 text-sm">Enter your credentials to access your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-[#26332A] mb-1.5">Email Address</label>
              <input
                type="email"
                placeholder="example@email.com"
                className="w-full h-11 px-4 text-sm rounded-xl border border-[#D6D1C4] bg-white focus:outline-none focus:border-[#6B8F71] focus:ring-2 focus:ring-[#6B8F71]/20 transition placeholder:text-[#9A9F97]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#26332A] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  className="w-full h-11 px-4 pr-16 text-sm rounded-xl border border-[#D6D1C4] bg-white focus:outline-none focus:border-[#6B8F71] focus:ring-2 focus:ring-[#6B8F71]/20 transition placeholder:text-[#9A9F97]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#55735A]"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-[#E8412C]/10 border border-[#E8412C]/30 text-[#C83220] rounded-xl p-3 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 text-sm rounded-xl bg-[#E8412C] hover:bg-[#CC3F31] text-white font-bold shadow-lg shadow-[#E8412C]/25 disabled:opacity-60 transition"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#D6D1C4]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-[#FCFBF9] px-3 text-[#6E756D]">or</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => googleLogin()}
            disabled={loading}
            className="w-full h-11 text-sm rounded-xl bg-white border border-[#D6D1C4] text-[#26332A] font-semibold flex items-center justify-center gap-2.5 hover:bg-[#EFECE3]/60 transition disabled:opacity-60"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path d="M22 6.5v11a2 2 0 0 1-2 2h-2V9.8l-6 4.5-6-4.5v9.7H4a2 2 0 0 1-2-2v-11A2 2 0 0 1 4 4.5h.8L12 10l7.2-5.5H20a2 2 0 0 1 2 2Z" fill="#EA4335" />
              <path d="M4 19.5h2V9.8l-4-3v10.7a2 2 0 0 0 2 2Z" fill="#4285F4" />
              <path d="M18 19.5h2a2 2 0 0 0 2-2V6.8l-4 3v9.7Z" fill="#34A853" />
              <path d="M2 6.8l10 7.5 10-7.5V4.5L12 10 2 4.5v2.3Z" fill="#FBBC05" />
            </svg>
            Continue with Gmail
          </button>

          <p className="text-center text-sm text-[#6E756D] mt-6">
            No account yet?{' '}
            <Link to="/register" className="font-bold text-[#55735A] hover:text-[#26332A] transition">
              Register as a customer
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}