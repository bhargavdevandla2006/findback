import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  HandHelping,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';

const ROLE_OPTIONS = [
  {
    value: 'student',
    title: 'Student',
    subtitle: 'Report lost items & submit claims',
    icon: GraduationCap,
  },
  {
    value: 'finder',
    title: 'Finder',
    subtitle: 'Log found items & verify owners',
    icon: HandHelping,
  },
];

export default function RegisterPage() {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    phone: '',
    department_or_community: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
        department_or_community: form.department_or_community,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PublicLayout>
      <section className="register-page relative overflow-hidden py-8 sm:py-12">
        <div aria-hidden="true" className="register-glow register-glow-one" />
        <div aria-hidden="true" className="register-glow register-glow-two" />
        <div className="container-app relative z-10">
          <div className="auth-card register-card mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-elevated lg:grid-cols-[0.78fr_1.22fr]">
            <aside className="auth-intro register-intro relative overflow-hidden bg-black px-7 py-8 text-white sm:px-10 sm:py-10 lg:flex lg:flex-col lg:justify-between">
              <div className="relative z-10">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-neutral-200 shadow-lg shadow-black/20">
                  <Sparkles className="h-6 w-6" />
                </span>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-neutral-300">
                  FindBack community
                </p>
                <h2 className="mt-3 max-w-sm font-display text-3xl font-extrabold leading-tight sm:text-4xl">
                  Lost things deserve a way back.
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-neutral-300">
                  Join your campus or community and make returning a belonging feel effortless.
                </p>
              </div>
              <div className="relative z-10 mt-8 hidden space-y-3 lg:block">
                {[
                  'Private ownership verification',
                  'Smart suggestions for possible matches',
                  'Real-time updates on your reports',
                ].map((item) => (
                  <p key={item} className="flex items-center gap-2.5 text-xs font-medium text-neutral-200">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-neutral-300" />
                    {item}
                  </p>
                ))}
              </div>
              <div aria-hidden="true" className="register-orbit absolute -bottom-28 -right-20 h-72 w-72 rounded-full border border-white/10" />
              <div aria-hidden="true" className="absolute -bottom-16 -right-8 h-48 w-48 rounded-full border border-white/10" />
            </aside>

            <div className="auth-form-panel p-6 sm:p-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-neutral-500">Get started</p>
                <h1 className="mt-2 font-display text-2xl font-extrabold text-neutral-900 sm:text-3xl">
                  Create your account
                </h1>
                <p className="mt-2 text-sm text-neutral-600">
                  Already registered?{' '}
                  <Link to="/login" className="font-semibold text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500">
                    Sign in here
                  </Link>
                </p>
              </div>

              <Alert message={error} className="mt-6" />

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* Role selection */}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                    Select Your Role
                  </span>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {ROLE_OPTIONS.map(({ value, title, subtitle, icon: Icon }) => {
                      const selected = form.role === value;
                      return (
                        <button
                          key={value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => handleChange('role', value)}
                          className={`register-role-option flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                            selected
                              ? 'is-selected'
                              : 'border-neutral-200 bg-neutral-50 hover:border-neutral-400'
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                              selected
                                ? 'bg-neutral-900 text-white'
                                : 'border border-neutral-200 bg-white text-neutral-600'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>
                            <span className="block text-sm font-bold text-neutral-900">{title}</span>
                            <span className="block text-xs text-neutral-600">{subtitle}</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-[11px] text-neutral-500">
                    Admin accounts are provisioned internally and cannot be registered publicly.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-name" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Full Name
                    </label>
                    <div className="relative mt-1.5">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={form.full_name}
                        onChange={(e) => handleChange('full_name', e.target.value)}
                        placeholder="Priya Nair"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-email" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Email Address
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        placeholder="priya@campus.edu"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-dept" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Department / Community
                    </label>
                    <div className="relative mt-1.5">
                      <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                      <input
                        id="reg-dept"
                        type="text"
                        value={form.department_or_community}
                        onChange={(e) => handleChange('department_or_community', e.target.value)}
                        placeholder="Computer Science"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-phone" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Phone (Optional)
                    </label>
                    <div className="relative mt-1.5">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                      <input
                        id="reg-phone"
                        type="text"
                        value={form.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="+1-555-0199"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="reg-pass" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                      <input
                        id="reg-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={form.password}
                        onChange={(e) => handleChange('password', e.target.value)}
                        placeholder="Min 8 chars, letter + number"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-10 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="reg-confirm" className="block text-xs font-semibold uppercase tracking-wider text-neutral-600">
                      Confirm Password
                    </label>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                      <input
                        id="reg-confirm"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={form.confirmPassword}
                        onChange={(e) => handleChange('confirmPassword', e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  variant="brand"
                  size="lg"
                  className="register-submit w-full"
                  disabled={submitting}
                >
                  {submitting ? 'Creating Account...' : 'Create my FindBack account'}
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
