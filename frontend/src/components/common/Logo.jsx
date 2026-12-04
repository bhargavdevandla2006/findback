import { Link } from 'react-router-dom';

export default function Logo({ light = false, monochrome = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';
  const iconStyle = monochrome
    ? 'bg-black text-white shadow-soft ring-1 ring-black/10'
    : 'bg-gradient-to-br from-navy-800 via-navy-900 to-brand-600 text-white shadow-soft ring-1 ring-white/15';
  const textColor = monochrome
    ? light
      ? 'text-white'
      : 'text-black'
    : light
      ? 'text-white'
      : 'text-navy-900';
  const backTextColor = monochrome
    ? textColor
    : light
      ? 'text-brand-300'
      : 'text-brand-600';

  return (
    <Link to="/" className="inline-flex items-center gap-2.5 focus:outline-none">
      <span
        className={`flex ${iconSize} items-center justify-center rounded-xl ${iconStyle}`}
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
          <path d="M11 8v6" />
          <path d="M8 11h6" />
        </svg>
      </span>
      <span className={`font-display ${textSize} font-bold tracking-tight ${textColor}`}>
        Find<span className={backTextColor}>Back</span>
      </span>
    </Link>
  );
}
