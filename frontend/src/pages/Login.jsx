import { useState } from 'react';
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
}