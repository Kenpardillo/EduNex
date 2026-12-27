
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/api';
import { saveSession } from '../services/auth';

export default function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    adminCode: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (form.role === 'admin' && !form.adminCode.trim()) {
      setError('Admin invitation code is required.');
      return;
    }

    setLoading(true);

    try {
      const result = await registerUser({
        fullName: form.fullName.trim(),
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: form.role,
        adminCode: form.adminCode,
      });

      saveSession(result);

      const role = result.user?.role;

      if (role === 'admin') {
        navigate('/dashboard/admin');
      } else if (role === 'seller') {
        navigate('/dashboard/seller');
      } else {
        navigate('/dashboard/customer');
      }
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="text-2xl font-bold">Create an Account</h1>
          <p className="text-sm opacity-70">
            Register as a Customer, Seller, or Admin to test the platform.
          </p>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
            <input
              className="input input-bordered w-full"
              name="fullName"
              placeholder="Full name"
              value={form.fullName}
              onChange={handleChange}
              required
            />

            <input
              className="input input-bordered w-full"
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              className="input input-bordered w-full"
              name="phone"
              placeholder="Phone (optional)"
              value={form.phone}
              onChange={handleChange}
            />

            <label className="text-sm font-semibold">Register as</label>
            <select
              className="select select-bordered w-full"
              name="role"
              value={form.role}
              onChange={handleChange}
            >
              <option value="customer">Customer</option>
              <option value="seller">Seller</option>
              <option value="admin">Admin</option>
            </select>

            {form.role === 'admin' && (
              <input
                className="input input-bordered w-full"
                type="password"
                name="adminCode"
                placeholder="Admin invitation code"
                value={form.adminCode}
                onChange={handleChange}
                required
              />
            )}

            <input
              className="input input-bordered w-full"
              type="password"
              name="password"
              placeholder="Password (min 6 characters)"
              value={form.password}
              onChange={handleChange}
              required
            />

            <input
              className="input input-bordered w-full"
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />

            {error && (
              <div className="alert alert-error text-sm">
                <span>{error}</span>
              </div>
            )}

            <button
              className="btn btn-primary mt-2"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="mt-4 text-sm">
            Already have an account?{' '}
            <Link to="/login" className="link link-primary">
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
