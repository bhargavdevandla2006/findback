import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Package,
  PackagePlus,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { fetchDashboardStats } from '../services/dashboardService';
import { getApiErrorMessage } from '../services/api';
import { capitalize, formatShortDate } from '../utilities/formatters';

const CHART_FILTERS = [
  { value: 'all', label: 'All reports' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];

const ACTIVITY_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'lost', label: 'Lost' },
  { value: 'found', label: 'Found' },
];

function AnimatedCounter({ value }) {
  const target = Number(value) || 0;
  const [count, setCount] = useState(0);
  const countRef = useRef(0);

  useEffect(() => {
    const from = countRef.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      countRef.current = target;
      setCount(target);
      return undefined;
    }

    let startTime;
    let frameId;
    const animate = (timestamp) => {
      if (startTime === undefined) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / 650, 1);
      const easedProgress = 1 - (1 - progress) ** 3;
      const nextCount = Math.round(from + (target - from) * easedProgress);
      countRef.current = nextCount;
      setCount(nextCount);

      if (progress < 1) frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return count.toLocaleString();
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [chartFilter, setChartFilter] = useState('all');
  const [activityFilter, setActivityFilter] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(null);

  async function loadDashboard() {
    setError('');
    try {
      const data = await fetchDashboardStats();
      setStats(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not refresh dashboard data.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  function refreshDashboard() {
    setRefreshing(true);
    loadDashboard();
  }

  const summary = stats?.summary || {};
  const chartData = stats?.categoryBreakdown || [];
  const recentActivity = stats?.recentActivity || [];
  const visibleActivity =
    activityFilter === 'all'
      ? recentActivity
      : recentActivity.filter((item) => item.type === activityFilter);
  const chartTotals = chartData.reduce(
    (totals, category) => ({
      lost: totals.lost + category.lost,
      found: totals.found + category.found,
    }),
    { lost: 0, found: 0 }
  );
  const chartMaximumValue = Math.max(
    1,
    ...chartData.map((category) =>
      chartFilter === 'lost'
        ? category.lost
        : chartFilter === 'found'
          ? category.found
          : Math.max(category.lost, category.found)
    )
  );
  const chartMaximum = chartMaximumValue <= 4
    ? 4
    : Math.ceil(chartMaximumValue / 4) * 4;
  const chartTicks = [0, 1, 2, 3, 4].map((step) => (chartMaximum / 4) * step).reverse();
  const firstName = user?.full_name?.trim().split(/\s+/)[0] || 'there';
  const updatedTime = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    : '';

  const cards = [
    {
      label: 'Lost reports',
      value: summary.totalLost ?? 0,
      icon: ShieldAlert,
      tone: 'bg-black text-white',
      to: '/browse?type=lost',
      detail: 'Browse lost items',
    },
    {
      label: 'Found reports',
      value: summary.totalFound ?? 0,
      icon: Package,
      tone: 'bg-neutral-200 text-black',
      to: '/browse?type=found',
      detail: 'Browse found items',
    },
    {
      label: 'Pending claims',
      value: summary.activeClaims ?? 0,
      icon: ClipboardCheck,
      tone: 'bg-neutral-100 text-black',
      to: '/my-claims',
      detail: 'Review claims',
    },
    {
      label: 'Items returned',
      value: summary.totalReturned ?? 0,
      icon: CheckCircle2,
      tone: 'border border-neutral-300 bg-white text-black',
      to: '/browse?status=returned',
      detail: 'See returned items',
    },
  ];

  function openCategory(category) {
    if (!category?.category_id) return;

    const params = new URLSearchParams({ category: String(category.category_id) });
    if (chartFilter !== 'all') params.set('type', chartFilter);
    navigate(`/browse?${params.toString()}`);
  }

  const activityBrowseUrl =
    activityFilter === 'all' ? '/browse' : `/browse?type=${activityFilter}`;

  return (
    <DashboardLayout title="Dashboard">
      <div className="dashboard-page space-y-6">
        <section className="dashboard-hero relative isolate overflow-hidden rounded-3xl bg-black p-6 text-white sm:p-8">
          <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-100">
                <Activity className="h-3.5 w-3.5" />
                Community overview
              </p>
              <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Welcome back, {firstName}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-300">
                Keep an eye on new reports, ownership claims, and the items making their way home.
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-300">
                <span>
                  Your reports <strong className="ml-1 text-white">{summary.myReports ?? 0}</strong>
                </span>
                <span>
                  Claims submitted{' '}
                  <strong className="ml-1 text-white">{summary.mySubmittedClaims ?? 0}</strong>
                </span>
                <span>
                  Claims to review{' '}
                  <strong className="ml-1 text-white">{summary.claimsToReview ?? 0}</strong>
                </span>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Button
                to="/report-lost"
                variant="secondary"
                size="sm"
                className="!border-neutral-300 !text-black hover:!border-black hover:!bg-neutral-100"
              >
                <PackagePlus className="h-4 w-4" />
                Report Lost
              </Button>
              <Button
                to="/report-found"
                variant="secondary"
                size="sm"
                className="!border-neutral-300 !text-black hover:!border-black hover:!bg-neutral-100"
              >
                <PackagePlus className="h-4 w-4" />
                Report Found
              </Button>
              <Button
                to="/browse"
                variant="secondary"
                size="sm"
                className="!border-neutral-300 !text-black hover:!border-black hover:!bg-neutral-100"
              >
                <Search className="h-4 w-4" />
                Browse
              </Button>
            </div>
          </div>
        </section>

        <Alert message={error} />

        <section aria-label="Platform summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map(({ label, value, icon: Icon, tone, to, detail }) => (
            <Link
              key={label}
              to={to}
              className="dashboard-kpi-card group block p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-neutral-500">
                    {label}
                  </p>
                  <p className="dashboard-stat-value mt-3 font-display text-3xl font-extrabold tracking-tight text-black">
                    {loading ? '—' : <AnimatedCounter value={value} />}
                  </p>
                </div>
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3">
                <span className="text-xs font-semibold text-neutral-600 transition-colors group-hover:text-black">
                  {detail}
                </span>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-black" />
              </div>
            </Link>
          ))}
        </section>

        <section className="grid items-start gap-6 lg:grid-cols-12" aria-label="Reports and activity">
          <div className="dashboard-panel overflow-hidden lg:col-span-7">
            <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 bg-gradient-to-r from-white to-neutral-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white shadow-md">
                  <Activity className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-black">Report analytics</h3>
                  <p className="mt-0.5 text-xs text-neutral-500">Compare reports by item category</p>
                </div>
              </div>
              <button
                type="button"
                onClick={refreshDashboard}
                disabled={loading || refreshing}
                aria-label="Refresh dashboard data"
                title="Refresh dashboard data"
                className="inline-flex h-9 w-9 items-center justify-center self-end rounded-xl border border-neutral-300 bg-white text-neutral-700 transition hover:border-black hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
              >
                <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-black">
                    {chartTotals.lost + chartTotals.found} reports
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {chartData.length} categories · Select a bar to explore matching items
                  </p>
                </div>
                <div
                  className="inline-flex w-fit rounded-xl border border-neutral-300 bg-neutral-100 p-1"
                  role="group"
                  aria-label="Filter report chart"
                >
                  {CHART_FILTERS.map((filter) => (
                    <button
                      key={filter.value}
                      type="button"
                      aria-pressed={chartFilter === filter.value}
                      onClick={() => setChartFilter(filter.value)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                        chartFilter === filter.value
                          ? 'bg-black text-white shadow-sm'
                          : 'text-neutral-600 hover:text-black'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
              </div>

              {loading ? (
                <div className="h-[320px] animate-pulse rounded-2xl bg-neutral-100" />
              ) : chartTotals.lost + chartTotals.found === 0 ? (
                <div className="flex h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 text-center">
                  <Package className="h-9 w-9 text-neutral-400" />
                  <p className="mt-3 text-sm font-bold text-black">No report data yet</p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-neutral-500">
                    Once lost or found items are reported, their category trends will appear here.
                  </p>
                </div>
              ) : (
                <div className="report-chart-2d">
                  <div className="report-chart-y-axis" aria-hidden="true">
                    {chartTicks.map((tick) => (
                      <span key={tick}>{Number.isInteger(tick) ? tick : tick.toFixed(1)}</span>
                    ))}
                  </div>
                  <div className="report-chart-grid">
                    {chartTicks.map((tick) => (
                      <span key={tick} aria-hidden="true" />
                    ))}
                    <div
                      className="report-chart-columns"
                      style={{ '--chart-columns': chartData.length }}
                    >
                      {chartData.map((category) => (
                        <button
                          type="button"
                          key={category.category_id || category.name}
                          className="report-chart-column"
                          onClick={() => openCategory(category)}
                          title={`View ${category.name} reports`}
                        >
                          <span className="report-chart-bars">
                            {chartFilter !== 'found' && (
                              <span
                                className="report-chart-bar report-chart-bar-lost"
                                style={{
                                  height: `${(category.lost / chartMaximum) * 100}%`,
                                }}
                                title={`${category.lost} lost`}
                              />
                            )}
                            {chartFilter !== 'lost' && (
                              <span
                                className="report-chart-bar report-chart-bar-found"
                                style={{
                                  height: `${(category.found / chartMaximum) * 100}%`,
                                }}
                                title={`${category.found} found`}
                              />
                            )}
                          </span>
                          <span className="report-chart-label">{category.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  {chartFilter === 'all' && (
                    <div className="report-chart-legend" aria-label="Chart legend">
                      <span><i className="report-chart-bar-lost" /> Lost</span>
                      <span><i className="report-chart-bar-found" /> Found</span>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-4 text-xs text-neutral-600">
                <p>
                  <strong className="text-black">{chartTotals.lost}</strong> lost
                  <span className="mx-2 text-neutral-300">/</span>
                  <strong className="text-neutral-500">{chartTotals.found}</strong> found
                </p>
                <p>{updatedTime ? `Updated at ${updatedTime}` : 'Waiting for first update'}</p>
              </div>
            </div>
          </div>

          <div className="dashboard-panel overflow-hidden lg:col-span-5">
            <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-5 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-black">
                  <ClipboardCheck className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-black">Recent activity</h3>
                  <p className="mt-0.5 text-xs text-neutral-500">Latest community reports</p>
                </div>
              </div>
              <Link
                to={activityBrowseUrl}
                className="inline-flex items-center gap-1 text-xs font-bold text-black underline-offset-4 hover:underline"
              >
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="p-5 sm:p-6">
              <div
                className="mb-4 flex w-fit rounded-xl border border-neutral-300 bg-neutral-100 p-1"
                role="group"
                aria-label="Filter recent activity"
              >
                {ACTIVITY_FILTERS.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    aria-pressed={activityFilter === filter.value}
                    onClick={() => setActivityFilter(filter.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      activityFilter === filter.value
                        ? 'bg-white text-black shadow-sm'
                        : 'text-neutral-600 hover:text-black'
                    }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="h-[76px] animate-pulse rounded-2xl bg-neutral-100" />
                  ))}
                </div>
              ) : visibleActivity.length === 0 ? (
                <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-5 text-center">
                  <Package className="h-8 w-8 text-neutral-400" />
                  <p className="mt-3 text-sm font-bold text-black">
                    {activityFilter === 'all'
                      ? 'No recent reports yet'
                      : `No recent ${activityFilter} reports`}
                  </p>
                  <Link
                    to={activityBrowseUrl}
                    className="mt-2 text-xs font-bold text-black underline-offset-4 hover:underline"
                  >
                    Browse reports <ArrowRight className="ml-1 inline h-3 w-3" />
                  </Link>
                </div>
              ) : (
                <div className="max-h-[390px] space-y-3 overflow-y-auto pr-1">
                  {visibleActivity.map((item) => (
                    <Link
                      key={item.id}
                      to={`/items/${item.id}`}
                      className="dashboard-list-item group block rounded-2xl border border-neutral-200 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            tone="neutral"
                            className={
                              item.type === 'lost'
                                ? '!border-black !bg-black !text-white'
                                : '!border-neutral-300 !bg-white !text-neutral-700'
                            }
                          >
                            {capitalize(item.type)}
                          </Badge>
                          <Badge
                            tone="neutral"
                            className="!border-neutral-200 !bg-neutral-100 !text-neutral-700"
                          >
                            {capitalize(item.status)}
                          </Badge>
                        </div>
                        <span className="shrink-0 text-[11px] text-neutral-500">
                          {formatShortDate(item.created_at)}
                        </span>
                      </div>
                      <p className="mt-2 truncate text-sm font-bold text-black">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-neutral-500">
                        {item.category_name} · {item.location}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
