import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Package,
  PackagePlus,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { fetchDashboardStats } from '../services/dashboardService';
import { getApiErrorMessage } from '../services/api';
import { capitalize, formatShortDate } from '../utilities/formatters';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardStats()
      .then(setStats)
      .catch((err) => setError(getApiErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const summary = stats?.summary || {};
  const chartData = stats?.categoryBreakdown || [];
  const recentActivity = stats?.recentActivity || [];

  const cards = [
    {
      label: 'Total Lost Items',
      value: summary.totalLost ?? 0,
      icon: ShieldAlert,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Total Found Items',
      value: summary.totalFound ?? 0,
      icon: Package,
      tone: 'bg-brand-50 text-brand-700',
    },
    {
      label: 'Active Claims',
      value: summary.activeClaims ?? 0,
      icon: ClipboardCheck,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    {
      label: 'Returned Items',
      value: summary.totalReturned ?? 0,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-navy-950 via-navy-900 to-brand-700 p-6 text-white shadow-card sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">
                {capitalize(user?.role)} Workspace
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
                Welcome back, {user?.full_name}
              </h2>
              <p className="mt-1 text-sm text-blue-100/90">
                My Reports: <strong>{summary.myReports ?? 0}</strong> · Submitted Claims:{' '}
                <strong>{summary.mySubmittedClaims ?? 0}</strong> · Claims to Review:{' '}
                <strong>{summary.claimsToReview ?? 0}</strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button to="/report-lost" className="bg-white text-navy-950 hover:bg-blue-50" size="sm">
                <PackagePlus className="h-4 w-4" />
                Report Lost
              </Button>
              <Button
                to="/report-found"
                className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
                size="sm"
              >
                <PackagePlus className="h-4 w-4" />
                Report Found
              </Button>
              <Button
                to="/browse"
                className="border border-white/25 bg-white/10 text-white hover:bg-white/20"
                size="sm"
              >
                <Search className="h-4 w-4" />
                Browse
              </Button>
            </div>
          </div>
        </div>

        <Alert message={error} />

        {/* KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="surface-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {label}
                </span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-navy-900">
                {loading ? '—' : value}
              </p>
            </div>
          ))}
        </div>

        {/* Chart + Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="surface-card p-6 lg:col-span-7">
            <h3 className="text-base font-bold text-navy-900">Lost vs. Found by Category</h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Live PostgreSQL aggregation across platform categories
            </p>
            <div className="mt-5 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="lost" name="Lost" fill="#d97706" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="found" name="Found" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface-card p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-navy-900">Recent Activity</h3>
              <Link to="/browse" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                View All &rarr;
              </Link>
            </div>

            {recentActivity.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">No recent reports recorded.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {recentActivity.map((item) => (
                  <Link
                    key={item.id}
                    to={`/items/${item.id}`}
                    className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-brand-200 hover:bg-white"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={item.type === 'lost' ? 'lost' : 'found'}>
                        {capitalize(item.type)}
                      </Badge>
                      <span className="text-[11px] text-slate-400">
                        {formatShortDate(item.created_at)}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-sm font-bold text-navy-900">{item.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      {item.category_name} · {item.location}
                    </p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
