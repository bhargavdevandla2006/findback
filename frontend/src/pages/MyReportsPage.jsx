import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Edit3, FileText, PackagePlus, RefreshCw, Search, Trash2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { deleteItem, fetchMyItems, updateItemStatus } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';
import { capitalize, formatShortDate } from '../utilities/formatters';

export default function MyReportsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadMyItems() {
    setLoading(true);
    try {
      const list = await fetchMyItems();
      setItems(list);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMyItems();
  }, []);

  async function handleStatusChange(itemId, status) {
    setError('');
    setNotice('');
    try {
      await updateItemStatus(itemId, status);
      setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, status } : it)));
      setNotice(`Item #${itemId} status updated to ${status}.`);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDelete(itemId) {
    if (!window.confirm('Delete this item report permanently?')) return;
    setError('');
    try {
      await deleteItem(itemId);
      setItems((prev) => prev.filter((it) => it.id !== itemId));
      setNotice('Report deleted.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <DashboardLayout title="My Reports">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-600">Your activity</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              My Item Reports
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Keep track of items you have lost or found and manage their status.
            </p>
          </div>
          {items.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              <Button to="/report-lost" variant="secondary" size="sm">
                <PackagePlus className="h-4 w-4" />
                Report Lost
              </Button>
              <Button to="/report-found" variant="primary" size="sm">
                <PackagePlus className="h-4 w-4" />
                Report Found
              </Button>
            </div>
          )}
        </div>

        <Alert message={error} />
        <Alert type="success" message={notice} />

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        ) : items.length === 0 && error ? (
          <div className="surface-card flex flex-col items-center px-6 py-12 text-center sm:px-10">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <RefreshCw className="h-6 w-6" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-navy-900">We couldn’t load your reports</h3>
            <p className="mt-1 max-w-md text-sm leading-6 text-slate-600">
              Check your connection and try again. Your reports have not been changed.
            </p>
            <Button variant="secondary" size="sm" className="mt-5" onClick={loadMyItems}>
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="report-empty-state surface-card relative isolate overflow-hidden bg-gradient-to-br from-white via-white to-brand-50/70 px-6 py-12 text-center sm:px-10 sm:py-16">
            <div className="report-empty-state-orb pointer-events-none absolute -right-20 -top-24 -z-10 h-64 w-64 rounded-full bg-brand-100/60 blur-3xl" />
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <FileText className="h-7 w-7" />
            </span>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand-600">
              Start with a report
            </p>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
              Nothing here just yet
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
              Tell your community what you lost or found. Add a few details so the right person can
              recognize it and get in touch.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Button to="/report-lost" variant="secondary">
                <PackagePlus className="h-4 w-4" />
                I lost something
              </Button>
              <Button to="/report-found" variant="brand">
                <PackagePlus className="h-4 w-4" />
                I found something
              </Button>
            </div>
            <Button to="/browse" variant="ghost" size="sm" className="mt-3">
              <Search className="h-3.5 w-3.5" />
              Browse existing reports
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="surface-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={item.type === 'lost' ? 'lost' : 'found'}>
                      {capitalize(item.type)}
                    </Badge>
                    <Badge tone={item.status}>{capitalize(item.status)}</Badge>
                    <Badge tone="neutral">{item.category_name}</Badge>
                    {Number(item.pending_claims_count) > 0 && (
                      <Badge tone="pending">
                        {item.pending_claims_count} Pending Claim(s)
                      </Badge>
                    )}
                  </div>
                  <Link
                    to={`/items/${item.id}`}
                    className="block text-base font-bold text-navy-900 hover:text-brand-600"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.location} · {formatShortDate(item.date_occurred)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(item.id, e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-900"
                    aria-label="Update item status"
                  >
                    <option value="open">Open</option>
                    <option value="matched">Matched</option>
                    <option value="claimed">Claimed</option>
                    <option value="returned">Returned</option>
                    <option value="closed">Closed</option>
                  </select>

                  <Button to={`/items/${item.id}/edit`} variant="secondary" size="sm">
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
