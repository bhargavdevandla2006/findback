import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin, PackageSearch, Search } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ItemCard from '../components/common/ItemCard';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { fetchCategories, fetchItems } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';

export default function BrowseItemsPage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesError, setCategoriesError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [filters, setFilters] = useState(() => {
    const type = searchParams.get('type');
    const status = searchParams.get('status');

    return {
      q: '',
      type: ['lost', 'found'].includes(type) ? type : '',
      category: searchParams.get('category') || 'all',
      location: '',
      status: ['open', 'matched', 'claimed', 'returned', 'closed'].includes(status) ? status : '',
      sort: 'newest',
      page: 1,
    };
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch((err) => {
        if (active) {
          setCategoriesError(getApiErrorMessage(err, 'Could not load item categories.'));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const params = {
          page: filters.page,
          limit: 9,
          sort: filters.sort,
        };
        if (filters.q.trim()) params.q = filters.q.trim();
        if (filters.type) params.type = filters.type;
        if (filters.category && filters.category !== 'all') params.category = filters.category;
        if (filters.location.trim()) params.location = filters.location.trim();
        if (filters.status) params.status = filters.status;

        const data = await fetchItems(params);
        if (!active) return;
        setItems(data.items || []);
        setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Could not load items from the server.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [filters]);

  function updateFilter(key, value) {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  }

  function resetFilters() {
    setSearchParams({}, { replace: true });
    setFilters({
      q: '',
      type: '',
      category: 'all',
      location: '',
      status: '',
      sort: 'newest',
      page: 1,
    });
  }

  const hasActiveFilters = Boolean(
    filters.q.trim() ||
      filters.type ||
      filters.category !== 'all' ||
      filters.location.trim() ||
      filters.status,
  );

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
            Community reports
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-neutral-900 sm:text-3xl">
            Find what went missing.
          </h1>
          <p className="mt-2 text-sm text-neutral-600">
            Search lost and found reports from your campus and community.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button to="/report-lost" variant="secondary" size="sm">
            Report Lost
          </Button>
          <Button to="/report-found" variant="primary" size="sm">
            Report Found
          </Button>
        </div>
      </div>

      <section className="surface-card space-y-5 p-4 sm:p-5" aria-labelledby="browse-filters-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="browse-filters-heading" className="text-base font-bold text-neutral-900">
              Search the directory
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Narrow reports by item, type, category, location, or status.
            </p>
          </div>
          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-xs font-semibold text-neutral-600">
            {pagination.total} {pagination.total === 1 ? 'report' : 'reports'}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative min-w-0">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Search item title or description"
              type="text"
              value={filters.q}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder="Search title, description..."
              className="browse-filter-control w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-3 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
            />
          </div>

          <div className="relative min-w-0">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Filter by location"
              type="text"
              value={filters.location}
              onChange={(e) => updateFilter('location', e.target.value)}
              placeholder="Filter location..."
              className="browse-filter-control w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-3 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="browse-filter-control min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
            className="browse-filter-control min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="matched">Matched</option>
            <option value="claimed">Claimed</option>
            <option value="returned">Returned</option>
            <option value="closed">Closed</option>
          </select>

          <select
            aria-label="Sort reports"
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="browse-filter-control min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-sm text-neutral-900 focus:border-neutral-500 focus:bg-white focus:outline-none"
          >
            <option value="newest">Newest Reported</option>
            <option value="oldest">Oldest Reported</option>
            <option value="date_desc">Incident Date (Recent)</option>
            <option value="date_asc">Incident Date (Earliest)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by item type">
            {[
              { value: '', label: 'All Types' },
              { value: 'lost', label: 'Lost Items' },
              { value: 'found', label: 'Found Items' },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                aria-pressed={filters.type === opt.value}
                onClick={() => updateFilter('type', opt.value)}
                className="browse-filter-chip rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilters && filters.sort === 'newest'}
            className="text-xs font-semibold text-neutral-600 transition hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Reset Filters
          </button>
        </div>
      </section>

      <Alert type="error" message={categoriesError} />

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-neutral-900">Recent reports</h2>
          <p className="mt-1 text-xs text-neutral-500">
            {loading ? 'Updating results...' : `${items.length} shown · ${pagination.total} total`}
          </p>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-neutral-600 underline decoration-neutral-300 underline-offset-4 transition hover:text-neutral-950"
          >
            Clear search
          </button>
        )}
      </div>

      {error ? (
        <div className="surface-card flex flex-col items-center gap-4 p-8 text-center">
          <Alert type="error" message={error} />
          <Button variant="secondary" size="sm" onClick={() => updateFilter('page', filters.page)}>
            Try Again
          </Button>
        </div>
      ) : loading ? (
        <div
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          role="status"
          aria-busy="true"
          aria-label="Loading reports"
        >
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="surface-card animate-pulse overflow-hidden" aria-hidden="true">
              <div className="h-44 bg-neutral-100" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-24 rounded bg-neutral-200" />
                <div className="h-5 w-3/4 rounded bg-neutral-200" />
                <div className="h-4 w-full rounded bg-neutral-100" />
                <div className="h-4 w-2/3 rounded bg-neutral-100" />
                <div className="mt-5 h-8 rounded bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <PackageSearch className="mx-auto h-10 w-10 text-neutral-400" />
          <h2 className="mt-3 text-lg font-bold text-neutral-900">No reports found</h2>
          <p className="mt-1 text-sm text-neutral-600">
            Try adjusting your search keywords, location, or status filter.
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={resetFilters}>
            Clear All Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-neutral-200 pt-5">
              <p className="text-xs font-medium text-neutral-500">
                Page {pagination.page} of {pagination.totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => updateFilter('page', pagination.page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => updateFilter('page', pagination.page + 1)}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (isAuthenticated) {
    return <DashboardLayout title="Browse Items">{content}</DashboardLayout>;
  }

  return (
    <PublicLayout>
      <div className="container-app py-10">{content}</div>
    </PublicLayout>
  );
}
