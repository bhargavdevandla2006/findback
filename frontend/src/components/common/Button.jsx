import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary: 'bg-black text-white hover:bg-neutral-800 shadow-soft focus-visible:ring-neutral-500',
  brand: 'bg-neutral-900 text-white hover:bg-neutral-800 shadow-soft focus-visible:ring-neutral-500',
  secondary:
    'bg-white text-neutral-900 border border-neutral-200 hover:border-neutral-400 hover:bg-neutral-50 shadow-sm focus-visible:ring-neutral-400',
  ghost: 'text-neutral-600 hover:text-black hover:bg-neutral-100/80 focus-visible:ring-neutral-400',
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
      <Link to={to} className={classes} data-variant={variant} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} data-variant={variant} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classes} data-variant={variant} {...props}>
      {children}
    </button>
  );
}
