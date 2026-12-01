const TONE_MAP = {
  lost: 'bg-amber-50 text-amber-800 border-amber-200/80',
  found: 'bg-brand-50 text-brand-700 border-brand-200/80',
  returned: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  matched: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  claimed: 'bg-sky-50 text-sky-700 border-sky-200/80',
  pending: 'bg-amber-50 text-amber-800 border-amber-200/80',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200/80',
  closed: 'bg-slate-200 text-slate-700 border-slate-300',
  open: 'bg-slate-100 text-slate-700 border-slate-200/80',
  neutral: 'bg-navy-50 text-navy-700 border-navy-100',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_MAP[tone] || TONE_MAP.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
