import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, FileText, PackagePlus, Trash2 } from 'lucide-react';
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
            <h2 className="font-display text-2xl font-extrabold text-navy-900">My Item Reports</h2>
            <p className="mt-1 text-sm text-slate-600">
              Edit details, update recovery statuses, or check pending claims on your posts.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Button to="/report-lost" variant="secondary" size="sm">
              <PackagePlus className="h-4 w-4" />
              Report Lost
            </Button>
            <Button to="/report-found" variant="primary" size="sm">
              <PackagePlus className="h-4 w-4" />
              Report Found
            </Button>
          </div>
        </div>

        <Alert message={error} />
        <Alert type="success" message={notice} />

        {loading ? (
          <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        ) : items.length === 0 ? (
          <div className="surface-card p-12 text-center">
            <FileText className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-lg font-bold text-navy-900">No reports yet</h3>
            <p className="mt-1 text-sm text-slate-600">
              Submit your first lost or found report to get started.
            </p>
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
