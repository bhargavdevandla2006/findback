import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Save, ShieldQuestion } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import { createItem, fetchCategories, fetchItemById, updateItem } from '../services/itemService';
import { getApiErrorMessage } from '../services/api';

export default function ReportItemPage({ defaultType = 'lost' }) {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    type: defaultType,
    title: '',
    description: '',
    category_id: '',
    location: '',
    date_occurred: new Date().toISOString().slice(0, 10),
    verification_question: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm((prev) => ({ ...prev, type: defaultType }));
  }, [defaultType]);

  useEffect(() => {
    fetchCategories()
      .then((cats) => {
        setCategories(cats);
        if (!isEditing && cats.length > 0) {
          setForm((prev) => ({ ...prev, category_id: prev.category_id || String(cats[0].id) }));
        }
      })
      .catch(() => {});
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    setLoading(true);
    fetchItemById(id)
      .then((data) => {
        const item = data.item;
        setForm({
          type: item.type,
          title: item.title,
          description: item.description,
          category_id: String(item.category_id),
          location: item.location,
          date_occurred: String(item.date_occurred).slice(0, 10),
          verification_question: item.verification_question || '',
        });
        if (item.image_url) setImagePreview(item.image_url);
      })
      .catch((err) => setError(getApiErrorMessage(err, 'Could not load item for editing.')))
      .finally(() => setLoading(false));
  }, [id, isEditing]);

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('type', form.type);
      payload.append('title', form.title);
      payload.append('description', form.description);
      payload.append('category_id', form.category_id);
      payload.append('location', form.location);
      payload.append('date_occurred', form.date_occurred);
      if (form.type === 'found' && form.verification_question.trim()) {
        payload.append('verification_question', form.verification_question.trim());
      }
      if (imageFile) {
        payload.append('image', imageFile);
      }

      const res = isEditing ? await updateItem(id, payload) : await createItem(payload);
      navigate(`/items/${res.item.id}`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to save item report.'));
    } finally {
      setSubmitting(false);
    }
  }

  const pageTitle = isEditing
    ? 'Edit Item Report'
    : form.type === 'lost'
      ? 'Report Lost Item'
      : 'Report Found Item';

  return (
    <DashboardLayout title={pageTitle}>
      <div className="report-item-form mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Button to="/my-reports" variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to My Reports
          </Button>
        </div>

        <div className="surface-card p-6 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold text-navy-900">{pageTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">
            Provide accurate details so FindBack&apos;s matching engine can surface possible matches.
          </p>

          <Alert message={error} className="mt-5" />

          {loading ? (
            <div className="mt-6 h-64 animate-pulse rounded-2xl bg-slate-100" />
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {/* Type toggle */}
              <div className="grid grid-cols-2 gap-3">
                {['lost', 'found'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={form.type === t}
                    onClick={() => setForm((p) => ({ ...p, type: t }))}
                    className={`report-type-toggle rounded-xl border px-4 py-3 text-sm font-bold transition ${
                      form.type === t
                        ? 'border-brand-600 bg-brand-50 text-navy-900 ring-2 ring-brand-500/20'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {t === 'lost' ? 'I Lost This Item' : 'I Found This Item'}
                  </button>
                ))}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Item Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., Navy Herschel Classic Backpack"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Category
                  </label>
                  <select
                    required
                    value={form.category_id}
                    onChange={(e) => setForm((p) => ({ ...p, category_id: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={form.location}
                    onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="e.g., Main Library · 2nd Floor"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Date {form.type === 'lost' ? 'Lost' : 'Found'}
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date_occurred}
                    onChange={(e) => setForm((p) => ({ ...p, date_occurred: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Description &amp; Identifying Keywords
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Describe color, brand, contents, distinguishing marks..."
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              {form.type === 'found' && (
                <div className="report-verification-panel rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
                  <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-navy-900">
                    <ShieldQuestion className="report-verification-icon h-4 w-4 text-brand-600" />
                    Private Verification Question (Recommended)
                  </label>
                  <p className="mt-1 text-xs text-slate-600">
                    Ask a question only the real owner can answer (e.g., lockscreen wallpaper, sticker inside, or serial suffix).
                  </p>
                  <input
                    type="text"
                    value={form.verification_question}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, verification_question: e.target.value }))
                    }
                    placeholder="What sticker or initials are inside the pocket?"
                    className="mt-2.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
                  />
                </div>
              )}

              {/* Image Upload */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Item Photo (JPG, PNG, WEBP · Max 5 MB)
                </label>
                <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-semibold text-navy-900 hover:border-brand-400 hover:bg-brand-50/40">
                    <ImagePlus className="h-4 w-4 text-brand-600" />
                    <span>{imageFile ? imageFile.name : 'Choose Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>

                  {imagePreview && (
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-20 w-28 rounded-xl border border-slate-200 object-cover"
                    />
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <Button to="/browse" variant="secondary">
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={submitting}>
                  <Save className="h-4 w-4" />
                  {submitting
                    ? 'Saving...'
                    : isEditing
                      ? 'Save Changes'
                      : `Submit ${form.type === 'lost' ? 'Lost' : 'Found'} Report`}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
