import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useGoogleLogin } from '@react-oauth/google';
import { loginUser } from '../services/api';
import { saveSession, userHasRole } from '../services/auth';
import './Login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  function getPostLoginPath(user) {
    if (location.state?.from?.pathname) return location.state.from.pathname;
    if (location.state?.sellerIntent) {
      return userHasRole(user, 'seller') ? '/dashboard/seller' : '/seller/apply';
    }
    return userHasRole(user, 'admin')
      ? '/dashboard/admin'
      : userHasRole(user, 'seller')
        ? '/dashboard/seller'
        : '/dashboard/customer';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await loginUser(email, password);
      saveSession(result, rememberMe);
      navigate(getPostLoginPath(result?.user), { replace: true });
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
        saveSession(result, rememberMe);
        navigate(getPostLoginPath(result?.user), { replace: true });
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
    <main className="login-page">
      <div className="login-frame">
        <section className="login-panel">
          <div className="login-panel__content">
            <header className="login-brand">
              <span className="login-brand__icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none">
                  <path d="M4 13h5l4 20h22l5-15H12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                  <circle cx="18" cy="38" r="2.5" fill="currentColor" />
                  <circle cx="34" cy="38" r="2.5" fill="currentColor" />
                  <path d="M6 7h5M3 11h5" stroke="#8174E8" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
              <span className="login-brand__words">
                <strong><span>Edu</span><em>Store</em></strong>
                <small>Connect AI</small>
              </span>
            </header>

            <div className="login-form-heading">
              <h1>Login</h1>
              <p>Access your account to continue shopping</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <label className="login-field">
                <span className="login-field__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M4.5 20c.7-3.5 3.2-5.3 7.5-5.3s6.8 1.8 7.5 5.3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="Email Address"
                  aria-label="Email Address"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>

              <label className="login-field">
                <span className="login-field__icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <rect x="4.5" y="10" width="15" height="10" rx="2" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  aria-label="Password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="login-password__toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.7" />
                      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="m3 3 18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c6.3 0 9.5 6 9.5 6a15 15 0 0 1-3.2 3.7M6.2 6.5C3.8 8.1 2.5 12 2.5 12s3.2 6 9.5 6c1 0 2-.2 2.8-.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </label>

              <div className="login-options">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <span className="login-remember__check" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none">
                      <path d="m3 8 3.1 3.1L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  Remember me
                </label>
                <button
                  type="button"
                  className="login-forgot"
                  onClick={() => setNotice('Password reset is not available yet. Please contact your store administrator.')}
                >
                  Forgot password?
                </button>
              </div>

              {error && <div className="login-error" role="alert">{error}</div>}
              {notice && <div className="login-notice" role="status">{notice}</div>}

              <button type="submit" disabled={loading} className="login-submit">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M13 5l7 7-7 7M20 12H4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="login-divider"><span>or</span></div>

            <button
              type="button"
              onClick={() => googleLogin()}
              disabled={loading}
              className="login-google"
            >
              <svg aria-hidden="true" className="login-google__icon" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.8 17.6 9.5 24 9.5Z" />
                <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.4-4.7 7.1l7.5 5.8c4.4-4.1 6.9-10.1 6.9-17.4Z" />
                <path fill="#FBBC05" d="M10.4 28.7c-.6-1.4-.9-3-.9-4.7s.3-3.2.9-4.7l-7.8-6.1A23.9 23.9 0 0 0 0 24c0 3.9.9 7.6 2.6 10.8l7.8-6.1Z" />
                <path fill="#34A853" d="M24 48c6.5 0 12-2.1 16-6.1l-7.5-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.4 0-11.7-4.3-13.6-10.1l-7.8 6.1C6.5 42.6 14.6 48 24 48Z" />
              </svg>
              Continue with Google
            </button>

            <p className="login-register">
              Don&apos;t have an account? <Link to="/register">Register as customer <span aria-hidden="true">→</span></Link>
            </p>
            <p className="login-register">
              Want to sell on EduStore? <Link to="/seller/apply">Apply as a seller <span aria-hidden="true">→</span></Link>
            </p>
          </div>
        </section>

        <section className="login-visual" aria-label="Shopping analytics dashboard illustration">
          <div className="login-visual__blob login-visual__blob--one" />
          <div className="login-visual__blob login-visual__blob--two" />
          <span className="login-visual__spark login-visual__spark--one" />
          <span className="login-visual__spark login-visual__spark--two" />
          <div className="login-visual__caption">
            <span>YOUR SMARTER SHOPPING SPACE</span>
            <strong>Everything you need,<br />all in one place.</strong>
          </div>
          <svg className="login-illustration" viewBox="0 0 760 590" role="img" aria-labelledby="illustration-title">
            <title id="illustration-title">A shopping dashboard with price charts and two shoppers</title>
            <ellipse cx="395" cy="525" rx="300" ry="28" fill="#DDD7F5" opacity=".1" />
            <path d="M85 410c-42-66-14-149 53-188 53-31 94-8 133-47 41-40 102-57 157-42 71 20 95 76 163 89 60 11 99 58 93 118-7 69-69 99-132 117-88 25-131 56-228 44-88-10-196-24-239-91Z" fill="#DCD5FF" opacity=".68" />
            <path d="M105 428c8-61 26-101 55-137M119 430c-6-69-30-102-62-124M130 430c20-54 44-77 79-96" stroke="#8174E8" strokeWidth="5" strokeLinecap="round" opacity=".55" />
            <ellipse cx="94" cy="307" rx="11" ry="31" transform="rotate(-35 94 307)" fill="#B7ADF3" />
            <ellipse cx="129" cy="337" rx="10" ry="28" transform="rotate(-50 129 337)" fill="#8174E8" />
            <ellipse cx="164" cy="355" rx="10" ry="28" transform="rotate(42 164 355)" fill="#B7ADF3" />
            <ellipse cx="129" cy="286" rx="10" ry="28" transform="rotate(28 129 286)" fill="#DCD5FF" />

            <rect x="190" y="94" width="418" height="292" rx="22" fill="#DDD7F5" opacity=".12" />
            <rect x="178" y="79" width="418" height="292" rx="20" fill="#fff" stroke="#E9E6FA" strokeWidth="3" />
            <path d="M198 79h54v292h-54a20 20 0 0 1-20-20V99a20 20 0 0 1 20-20Z" fill="#17134B" />
            <circle cx="225" cy="112" r="7" fill="#8174E8" />
            <circle cx="225" cy="153" r="6" fill="#DCD5FF" />
            <circle cx="225" cy="192" r="6" fill="#DCD5FF" opacity=".7" />
            <circle cx="225" cy="231" r="6" fill="#DCD5FF" opacity=".7" />
            <circle cx="225" cy="270" r="6" fill="#DCD5FF" opacity=".7" />
            <rect x="278" y="102" width="119" height="12" rx="6" fill="#17134B" />
            <rect x="278" y="123" width="80" height="6" rx="3" fill="#DDD7F5" />
            <rect x="278" y="154" width="113" height="68" rx="10" fill="#F1EFFB" />
            <rect x="290" y="168" width="45" height="6" rx="3" fill="#716C8A" />
            <rect x="290" y="184" width="77" height="7" rx="3.5" fill="#E9E6FA" />
            <rect x="290" y="184" width="54" height="7" rx="3.5" fill="#8174E8" />
            <rect x="290" y="200" width="77" height="7" rx="3.5" fill="#E9E6FA" />
            <rect x="290" y="200" width="37" height="7" rx="3.5" fill="#8174E8" />
            <rect x="408" y="154" width="165" height="68" rx="10" fill="#F1EFFB" />
            <path d="M422 204c18-21 26 3 42-15s27 7 42-10 23 0 52-17" stroke="#8174E8" strokeWidth="4" strokeLinecap="round" />
            <path d="M422 210h136" stroke="#DDD7F5" strokeWidth="2" />
            <rect x="278" y="236" width="295" height="115" rx="10" fill="#F1EFFB" />
            <circle cx="333" cy="293" r="35" fill="#8174E8" />
            <path d="M333 258a35 35 0 0 1 31 51l-31-16v-35Z" fill="#8174E8" />
            <path d="M333 293l31 16a35 35 0 0 1-53 12l22-28Z" fill="#DCD5FF" />
            <rect x="390" y="258" width="10" height="68" rx="5" fill="#8174E8" />
            <rect x="410" y="278" width="10" height="48" rx="5" fill="#B7ADF3" />
            <rect x="430" y="266" width="10" height="60" rx="5" fill="#8174E8" />
            <rect x="450" y="286" width="10" height="40" rx="5" fill="#DCD5FF" />
            <rect x="478" y="261" width="74" height="6" rx="3" fill="#716C8A" />
            <circle cx="483" cy="284" r="4" fill="#8174E8" />
            <rect x="494" y="281" width="56" height="5" rx="2.5" fill="#DDD7F5" />
            <circle cx="483" cy="302" r="4" fill="#8174E8" />
            <rect x="494" y="299" width="45" height="5" rx="2.5" fill="#DDD7F5" />
            <circle cx="483" cy="320" r="4" fill="#B7ADF3" />
            <rect x="494" y="317" width="51" height="5" rx="2.5" fill="#DDD7F5" />
            <path d="M332 372v26h111v-26" fill="#E9E6FA" />
            <path d="M306 399h163" stroke="#8174E8" strokeWidth="8" strokeLinecap="round" />

            <circle cx="645" cy="119" r="24" fill="#8174E8" opacity=".9" />
            <circle cx="105" cy="195" r="12" fill="#8174E8" opacity=".65" />
            <circle cx="627" cy="266" r="9" fill="#B7ADF3" />
            <path d="m637 172 7 13 14 2-10 10 2 14-13-7-13 7 2-14-10-10 14-2 7-13Z" fill="#8174E8" opacity=".9" />

            <circle cx="207" cy="359" r="20" fill="#7B442F" />
            <path d="M187 358c1-21 17-28 33-20 8 4 11 12 10 21-7-8-13-14-23-15-5 7-11 12-20 14Z" fill="#17134B" />
            <path d="M183 381c7-8 15-12 25-12 11 0 20 5 26 13l-8 74h-42l-9-53c-1-8 2-16 8-22Z" fill="#8174E8" />
            <path d="m187 392-19 42 13 8 23-32M226 394l17 31-10 8-20-25" fill="none" stroke="#7B442F" strokeWidth="10" strokeLinecap="round" />
            <path d="m188 455-5 67h18l13-62M217 459l3 63h18l-3-69" fill="#17134B" />
            <path d="M178 522h25M218 522h24" stroke="#17134B" strokeWidth="8" strokeLinecap="round" />
            <rect x="147" y="403" width="38" height="49" rx="4" transform="rotate(-8 147 403)" fill="#fff" stroke="#DCD5FF" strokeWidth="2" />
            <rect x="155" y="414" width="7" height="23" rx="2" fill="#8174E8" />
            <rect x="166" y="421" width="7" height="16" rx="2" fill="#8174E8" />
            <rect x="177" y="410" width="4" height="27" rx="2" fill="#B7ADF3" />

            <circle cx="548" cy="361" r="21" fill="#8B513B" />
            <path d="M528 359c1-22 19-30 35-20 7 4 9 11 8 19-8-2-16-8-20-15-5 8-13 13-23 16Z" fill="#17134B" />
            <path d="M524 385c7-10 15-14 25-14 11 0 20 5 26 15l-5 72h-48l-8-51c-1-8 3-16 10-22Z" fill="#8174E8" />
            <path d="m532 391-23 27-32-14M570 391l16-30" fill="none" stroke="#8B513B" strokeWidth="10" strokeLinecap="round" />
            <path d="m533 456-8 67h18l16-62M558 458l5 65h18l-1-67" fill="#17134B" />
            <path d="M522 523h25M562 523h23" stroke="#17134B" strokeWidth="8" strokeLinecap="round" />

            <path d="M597 445h42l7 69h-54l5-69Z" fill="#8174E8" />
            <path d="M607 446v-8a11 11 0 0 1 22 0v8" fill="none" stroke="#8174E8" strokeWidth="5" />
            <path d="M610 467h17M610 475h17M610 483h17" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
            <path d="M638 462h38l7 52h-51l6-52Z" fill="#8174E8" />
            <path d="M648 463v-7a9 9 0 0 1 18 0v7" fill="none" stroke="#8174E8" strokeWidth="4" />
            <path d="M650 482h14l4 11h-15l-3-11Z" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="654" cy="497" r="1.5" fill="#fff" />
            <circle cx="666" cy="497" r="1.5" fill="#fff" />
          </svg>
        </section>
      </div>
    </main>
  );
}