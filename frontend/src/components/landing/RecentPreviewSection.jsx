import { useMemo, useState } from 'react';
import { Calendar, MapPin, Search, X } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import ItemCard from '../common/ItemCard';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { LANDING_CATEGORIES, LANDING_SAMPLE_LISTINGS } from '../../utilities/constants';
import { capitalize, formatShortDate } from '../../utilities/formatters';

export default function RecentPreviewSection() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeItem, setActiveItem] = useState(null);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return LANDING_SAMPLE_LISTINGS.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (
        query &&
        !`${item.title} ${item.description} ${item.location}`.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    });
  }, [selectedCategory, typeFilter, searchQuery]);

  return (
    <section id="listings" className="motion-section py-20 sm:py-24">
      <div className="container-app">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            align="left"
            eyebrow="UI Preview · Sample Data"
            title="Searchable campus & community listings"
            description="Filter by lost or found status, category, and keywords. Live database listings connect in Phase 4 & 5."
          />
          <Button to="/browse" variant="secondary">
            Open Full Directory &rarr;
          </Button>
        </div>

        {/* Filter bar */}
        <div className="mt-10 surface-card p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sample items, buildings, keywords..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-navy-900 placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {['all', 'lost', 'found'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    typeFilter === t
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {t === 'all' ? 'All Reports' : `${capitalize(t)} Only`}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
            {LANDING_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  selectedCategory === category
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Cards grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-8 surface-card p-12 text-center">
            <p className="text-base font-bold text-navy-900">No matching sample items</p>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your search keyword or switching category filters.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={() => {
                setSelectedCategory('All');
                setTypeFilter('all');
                setSearchQuery('');
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ItemCard key={item.id} item={item} onSelect={setActiveItem} />
            ))}
          </div>
        )}
      </div>

      {/* Preview inspection modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm"
          onClick={() => setActiveItem(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2">
                <Badge tone={activeItem.type === 'lost' ? 'lost' : 'found'}>
                  {capitalize(activeItem.type)} Report
                </Badge>
                <Badge tone="neutral">{activeItem.category}</Badge>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <h3 className="mt-4 text-xl font-bold text-navy-900">{activeItem.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{activeItem.description}</p>

            <div className="mt-5 space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-600" />
                <span className="font-semibold text-navy-900">{activeItem.location}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-slate-400" />
                <span>Reported on {formatShortDate(activeItem.date)}</span>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button variant="secondary" size="sm" onClick={() => setActiveItem(null)}>
                Close
              </Button>
              <Button to="/register" variant="primary" size="sm">
                Sign Up to Claim or Match
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
