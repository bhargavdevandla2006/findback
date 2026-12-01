import { useEffect, useState } from 'react';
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

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [filters, setFilters] = useState({
    q: '',
    type: '',
    category: 'all',
    location: '',
    status: '',
    sort: 'newest',
    page: 1,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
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

  const content = (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Browse Lost &amp; Found Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search verified reports across campus and community zones ({pagination.total} total).
          </p>
        </div>
        <div className="flex gap-2.5">
          <Button to="/report-lost" variant="secondary" size="sm">
            Report Lost
          </Button>
          <Button to="/report-found" variant="primary" size="sm">
            Report Found
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="surface-card p-4 sm:p-5 space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => updateFilter('q', e.target.value)}
              placeholder="Search title, description..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="relative md:col-span-3">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.location}
              onChange={(e) => updateFilter('location', e.target.value)}
              placeholder="Filter location..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <select
            value={filters.category}
            onChange={(e) => updateFilter('category', e.target.value)}
            className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          <select
            value={filters.status}
            onChange={(e) => updateFilter('status', e.target.value)}
            className="md:col-span-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="matched">Matched</option>
            <option value="claimed">Claimed</option>
            <option value="returned">Returned</option>
          </select>

          <select
            value={filters.sort}
            onChange={(e) => updateFilter('sort', e.target.value)}
            className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="newest">Newest Reported</option>
            <option value="oldest">Oldest Reported</option>
            <option value="date_desc">Incident Date (Recent)</option>
            <option value="date_asc">Incident Date (Earliest)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap gap-2">
            {[
              { value: '', label: 'All Types' },
              { value: 'lost', label: 'Lost Items' },
              { value: 'found', label: 'Found Items' },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => updateFilter('type', opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filters.type === opt.value
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <Alert message={error} />

      {/* Items Grid */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="surface-card h-80 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="surface-card p-12 text-center">
          <PackageSearch className="mx-auto h-10 w-10 text-slate-400" />
          <h2 className="mt-3 text-lg font-bold text-navy-900">No items match your filters</h2>
          <p className="mt-1 text-sm text-slate-600">
            Try adjusting your search keywords, location, or status filter.
          </p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={resetFilters}>
            Clear All Filters
          </Button>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-5">
              <p className="text-xs font-medium text-slate-500">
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
