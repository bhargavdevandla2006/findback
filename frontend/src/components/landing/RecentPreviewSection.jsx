import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import SectionHeader from '../common/SectionHeader';
import ItemCard from '../common/ItemCard';
import Button from '../common/Button';
import Alert from '../common/Alert';
import { fetchCategories, fetchItems } from '../../services/itemService';
import { getApiErrorMessage } from '../../services/api';
import { capitalize } from '../../utilities/formatters';

const TYPE_FILTERS = [
  { value: 'all', label: 'All reports' },
  { value: 'lost', label: 'Lost items' },
  { value: 'found', label: 'Found items' },
];

export default function RecentPreviewSection() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [itemsError, setItemsError] = useState('');
  const [categoriesError, setCategoriesError] = useState('');

  useEffect(() => {
    let active = true;

    fetchCategories()
      .then((result) => {
        if (active) setCategories(result);
      })
      .catch((error) => {
        if (active) {
          setCategoriesError(getApiErrorMessage(error, 'Could not load report categories.'));
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timeoutId = window.setTimeout(async () => {
      setLoading(true);
      setItemsError('');

      const params = { page: 1, limit: 6, sort: 'newest' };
      if (typeFilter !== 'all') params.type = typeFilter;
      if (selectedCategory !== 'all') params.category = selectedCategory;
      if (searchQuery.trim()) params.q = searchQuery.trim();

      try {
        const result = await fetchItems(params);
        if (active) setItems(result.items || []);
      } catch (error) {
        if (active) {
          setItemsError(getApiErrorMessage(error, 'Could not load recent reports.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    }, searchQuery.trim() ? 250 : 0);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [selectedCategory, typeFilter, searchQuery]);

  function resetFilters() {
    setSelectedCategory('all');
    setTypeFilter('all');
    setSearchQuery('');
  }

  const hasFilters =
    selectedCategory !== 'all' || typeFilter !== 'all' || Boolean(searchQuery.trim());

  return (
    <section id="listings" className="motion-section py-20 sm:py-24">
      <div className="container-app">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader
            align="left"
            eyebrow="Community reports"
            title="Recently reported items"
            description="Search the latest real lost and found reports from the FindBack community."
          />
          <Button to="/browse" variant="secondary">
            Explore all items &rarr;
          </Button>
        </div>

        <div className="surface-card mt-10 space-y-4 p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search reports, places, or details..."
                aria-label="Search recent reports"
                className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-500/20"
              />
            </div>

            <div className="flex flex-wrap gap-2" aria-label="Filter reports by type">
              {TYPE_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={typeFilter === filter.value}
                  onClick={() => setTypeFilter(filter.value)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    typeFilter === filter.value
                      ? 'bg-black text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {categoriesError && <Alert message={categoriesError} />}

          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
              <button
                type="button"
                aria-pressed={selectedCategory === 'all'}
                onClick={() => setSelectedCategory('all')}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  selectedCategory === 'all'
                    ? 'border-black bg-black text-white'
                    : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                }`}
              >
                All categories
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={selectedCategory === String(category.id)}
                  onClick={() => setSelectedCategory(String(category.id))}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    selectedCategory === String(category.id)
                      ? 'border-black bg-black text-white'
                      : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-400'
                  }`}
                >
                  {capitalize(category.name)}
                </button>
              ))}
            </div>
          )}
        </div>

        <Alert message={itemsError} className="mt-5" />

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading reports">
            {[1, 2, 3].map((index) => (
              <div
                key={index}
                className="surface-card h-80 animate-pulse bg-neutral-100"
                aria-hidden="true"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="surface-card mt-8 p-10 text-center sm:p-12">
            <p className="text-base font-bold text-black">
              {hasFilters ? 'No reports match those filters' : 'No reports to show yet'}
            </p>
            <p className="mt-1 text-sm text-neutral-600">
              {hasFilters
                ? 'Try another search or clear the filters.'
                : 'New community reports will appear here as they are submitted.'}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {hasFilters && (
                <Button variant="secondary" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              )}
              <Button to="/browse" variant="primary" size="sm">
                Browse all items
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
