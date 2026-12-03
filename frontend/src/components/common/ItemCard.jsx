import { Link } from 'react-router-dom';
import { Calendar, MapPin, Package, Sparkles } from 'lucide-react';
import Badge from './Badge';
import { capitalize, formatShortDate } from '../../utilities/formatters';

export default function ItemCard({ item, onSelect }) {
  const isLost = item.type === 'lost';
  const categoryLabel = item.category_name || item.category || 'Item';
  const statusTone = ['returned', 'matched', 'claimed', 'closed'].includes(item.status)
    ? item.status
    : 'open';

  return (
    <article className="motion-card surface-card-hover group flex flex-col overflow-hidden">
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col justify-between bg-gradient-to-br ${item.accent || (isLost ? 'from-navy-800 to-slate-800' : 'from-navy-900 to-brand-700')} p-4 text-white`}
          >
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-sm">
                {categoryLabel}
              </span>
              {item.matchScore && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-navy-900 shadow-sm">
                  <Sparkles className="h-3 w-3 text-brand-600" />
                  {item.matchScore}% Match
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 opacity-90">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                <Package className="h-5 w-5" />
              </div>
              <p className="text-xs font-medium text-blue-100">
                {isLost ? 'Owner looking for item' : 'Held safely for verification'}
              </p>
            </div>
          </div>
        )}

        {item.image_url && (
          <div className="absolute left-3 top-3 flex items-center gap-1.5">
            <Badge tone="neutral" className="bg-white/95 backdrop-blur-sm">
              {categoryLabel}
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <Badge tone={isLost ? 'lost' : 'found'}>
            {isLost ? 'Lost Report' : 'Found Report'}
          </Badge>
          <Badge tone={statusTone}>{capitalize(item.status)}</Badge>
        </div>

        <h3 className="text-base font-bold text-navy-900 line-clamp-1 group-hover:text-brand-600 transition-colors">
          {item.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 line-clamp-2">
          {item.description}
        </p>

        <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-600" />
            <span className="truncate font-medium text-slate-700">{item.location}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              {formatShortDate(item.date || item.date_occurred)}
            </span>
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(item)}
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                Inspect &rarr;
              </button>
            ) : (
              <Link
                to={`/items/${item.id}`}
                className="font-semibold text-brand-600 hover:text-brand-700"
              >
                View Details &rarr;
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
