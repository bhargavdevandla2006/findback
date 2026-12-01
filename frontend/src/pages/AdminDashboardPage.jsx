import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DashboardLayout from '../layouts/DashboardLayout';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import {
  createCategory,
  deleteCategory,
  fetchAdminAnalytics,
  fetchAdminClaims,
  fetchAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from '../services/adminService';
import { deleteItem, fetchCategories, fetchItems } from '../services/itemService';
import { reviewClaim } from '../services/claimService';
import { getApiErrorMessage } from '../services/api';
import { capitalize } from '../utilities/formatters';

const PIE_COLORS = ['#1d4ed8', '#0f1d38', '#059669', '#d97706', '#64748b'];

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [anData, userList, itemRes, claimList, catList] = await Promise.all([
        fetchAdminAnalytics(),
        fetchAdminUsers(),
        fetchItems({ limit: 40, sort: 'newest' }),
        fetchAdminClaims(),
        fetchCategories(),
      ]);
      setAnalytics(anData);
      setUsers(userList);
      setItems(itemRes.items || []);
      setClaims(claimList);
      setCategories(catList);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleToggleUser(u) {
    setError('');
    setNotice('');
    try {
      const res = await updateAdminUserStatus(u.id, !u.is_active);
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleRoleChange(userId, role) {
    setError('');
    setNotice('');
    try {
      const res = await updateAdminUserRole(userId, role);
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDeleteItem(itemId) {
    if (!window.confirm('Delete this item report?')) return;
    try {
      await deleteItem(itemId);
      setNotice('Item deleted.');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleReviewClaim(claimId, status) {
    try {
      const res = await reviewClaim(claimId, { status });
      setNotice(res.message);
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleCreateCategory(e) {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    setError('');
    try {
      await createCategory(newCategory);
      setNewCategory({ name: '', description: '' });
      setNotice('Category created.');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDeleteCategory(catId) {
    try {
      await deleteCategory(catId);
      setNotice('Category removed.');
      await loadAll();
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy-900">
              Platform Administration
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Manage users, items, ownership claims, categories, and platform analytics.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {['analytics', 'users', 'items', 'claims', 'categories'].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tab === t ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                {capitalize(t)}
              </button>
            ))}
          </div>
        </div>

        <Alert message={error} />
        <Alert type="success" message={notice} />

        {loading ? (
          <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
        ) : tab === 'analytics' && analytics ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="surface-card p-5">
                <p className="text-xs font-semibold uppercase text-slate-500">Total Users</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                  {analytics.users.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">{analytics.users.active} active</p>
              </div>
              <div className="surface-card p-5">
                <p className="text-xs font-semibold uppercase text-slate-500">Total Items</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                  {analytics.items.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {analytics.items.lost} lost · {analytics.items.found} found
                </p>
              </div>
              <div className="surface-card p-5">
                <p className="text-xs font-semibold uppercase text-slate-500">Total Claims</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-navy-900">
                  {analytics.claims.total}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {analytics.claims.pending} pending review
                </p>
              </div>
              <div className="surface-card p-5">
                <p className="text-xs font-semibold uppercase text-slate-500">Returned Items</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-emerald-700">
                  {analytics.items.returned}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {analytics.claims.approved} approved claims
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="surface-card p-6">
                <h3 className="text-base font-bold text-navy-900">Items by Category</h3>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.itemsByCategory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#1d4ed8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="surface-card p-6">
                <h3 className="text-base font-bold text-navy-900">Item Status Distribution</h3>
                <div className="mt-4 h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.statusDistribution}
                        dataKey="value"
                        nameKey="name"
                        outerRadius={95}
                        label
                      >
                        {analytics.statusDistribution.map((entry, idx) => (
                          <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        ) : tab === 'users' ? (
          <div className="surface-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-navy-900">{u.full_name}</p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold"
                      >
                        <option value="student">student</option>
                        <option value="finder">finder</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={u.is_active ? 'returned' : 'rejected'}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Button variant="secondary" size="sm" onClick={() => handleToggleUser(u)}>
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'items' ? (
          <div className="surface-card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Item</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Reporter</th>
                  <th className="px-5 py-3.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/items/${item.id}`}
                        className="font-bold text-navy-900 hover:text-brand-600"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-slate-500">{item.location}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={item.type}>{capitalize(item.type)}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={item.status}>{capitalize(item.status)}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{item.reporter_name}</td>
                    <td className="px-5 py-3.5">
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteItem(item.id)}>
                        <Trash2 className="h-4 w-4 text-rose-600" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : tab === 'claims' ? (
          <div className="space-y-3">
            {claims.map((c) => (
              <div
                key={c.id}
                className="surface-card flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={c.status}>{capitalize(c.status)}</Badge>
                    <Link
                      to={`/items/${c.item_id}`}
                      className="text-sm font-bold text-navy-900 hover:text-brand-600"
                    >
                      {c.item_title}
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Claimant: <strong>{c.claimant_name}</strong> · Answer: {c.verification_answer}
                  </p>
                </div>
                {c.status === 'pending' && (
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleReviewClaim(c.id, 'approved')}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleReviewClaim(c.id, 'rejected')}
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <form onSubmit={handleCreateCategory} className="surface-card p-6 space-y-4 lg:col-span-4">
              <h3 className="text-base font-bold text-navy-900">Add Category</h3>
              <input
                type="text"
                required
                placeholder="Category name"
                value={newCategory.name}
                onChange={(e) => setNewCategory((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={newCategory.description}
                onChange={(e) => setNewCategory((p) => ({ ...p, description: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
              />
              <Button type="submit" variant="primary" size="sm">
                <Plus className="h-4 w-4" />
                Create Category
              </Button>
            </form>

            <div className="surface-card p-6 lg:col-span-8 space-y-3">
              <h3 className="text-base font-bold text-navy-900">Existing Categories</h3>
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-bold text-navy-900">
                      {cat.name}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({cat.item_count} items)
                      </span>
                    </p>
                    {cat.description && <p className="text-xs text-slate-500">{cat.description}</p>}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={Number(cat.item_count) > 0}
                    onClick={() => handleDeleteCategory(cat.id)}
                  >
                    <Trash2 className="h-4 w-4 text-rose-600" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
