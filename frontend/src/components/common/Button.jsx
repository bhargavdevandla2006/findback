import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-navy-900 text-white hover:bg-navy-800 shadow-soft focus-visible:ring-brand-500',
  brand:
    'bg-brand-600 text-white hover:bg-brand-700 shadow-soft focus-visible:ring-brand-500',
  secondary:
    'bg-white text-navy-900 border border-slate-200 hover:border-navy-200 hover:bg-slate-50 shadow-sm focus-visible:ring-navy-400',
  ghost:
    'text-slate-600 hover:text-navy-900 hover:bg-slate-100/80 focus-visible:ring-navy-300',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs font-semibold rounded-lg',
  md: 'px-5 py-2.5 text-sm font-semibold rounded-xl',
  lg: 'px-6 py-3.5 text-sm font-semibold rounded-xl',
};

export default function Button({
  children,
  to,
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const classes = `button-motion inline-flex items-center justify-center gap-2 transition-all duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`;

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
