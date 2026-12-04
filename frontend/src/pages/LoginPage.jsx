import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';

const DEMO_ACCOUNTS = [
  { label: 'Student Demo', email: 'aarav.student@findback.edu', password: 'Password@123' },
  { label: 'Finder Demo', email: 'jordan.finder@findback.edu', password: 'Password@123' },
  { label: 'Admin Demo', email: 'admin@findback.edu', password: 'Password@123' },
];

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const signedInUser = await login({ email, password });
      const destination =
        location.state?.from || (signedInUser.role === 'admin' ? '/admin' : '/dashboard');
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemo(demo) {
    setEmail(demo.email);
    setPassword(demo.password);
    setError('');
  }

  return (
    <PublicLayout>
      <section className="container-app py-12 sm:py-16">
        <div className="auth-card mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-elevated lg:grid-cols-12">
          {/* Left panel */}
          <div className="auth-intro flex flex-col justify-between bg-black p-8 text-white lg:col-span-5 sm:p-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-neutral-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Private account access
              </div>
              <h1 className="mt-5 font-display text-2xl font-extrabold sm:text-3xl">
                Welcome back to FindBack
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                Sign in to manage your lost or found reports, review possible matches, and respond
                to ownership verification claims.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-200">
                Seeded Demo Accounts
              </p>
              <p className="mt-1 text-[11px] text-neutral-300">
                Click to autofill (`Password@123`):
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    onClick={() => fillDemo(demo)}
                    className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
                  >
                    {demo.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right form */}
          <div className="auth-form-panel p-8 lg:col-span-7 sm:p-10">
            <h2 className="font-display text-2xl font-bold text-neutral-900">Sign in to your account</h2>
            <p className="mt-1.5 text-sm text-neutral-600">
              New to FindBack?{' '}
              <Link to="/register" className="font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500">
                Create an account
              </Link>
            </p>

            <Alert message={error} className="mt-5" />

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@campus.edu"
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-11 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
