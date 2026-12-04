const TONE_MAP = {
  lost: 'bg-neutral-900 text-white border-neutral-900',
  found: 'bg-neutral-100 text-neutral-900 border-neutral-200',
  returned: 'bg-neutral-200 text-neutral-900 border-neutral-300',
  approved: 'bg-neutral-200 text-neutral-900 border-neutral-300',
  matched: 'bg-neutral-100 text-neutral-900 border-neutral-200',
  claimed: 'bg-neutral-200 text-neutral-900 border-neutral-300',
  pending: 'bg-neutral-100 text-neutral-800 border-neutral-200',
  rejected: 'bg-white text-neutral-700 border-neutral-300',
  closed: 'bg-neutral-200 text-neutral-700 border-neutral-300',
  open: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  neutral: 'bg-neutral-50 text-neutral-700 border-neutral-200',
};

export default function Badge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`status-badge inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_MAP[tone] || TONE_MAP.neutral} ${className}`}
      data-tone={tone}
    >
      {children}
    </span>
  );
}
