import { Link } from 'react-router-dom';
import Spinner from './Spinner.jsx';

const VARIANT_CLASSES = {
  primary:
    'bg-emerald-700 text-white shadow-sm hover:bg-emerald-800 active:bg-emerald-900 border border-transparent',
  secondary:
    'bg-emerald-100 text-emerald-900 hover:bg-emerald-200 active:bg-emerald-300 border border-emerald-200',
  outline:
    'bg-white text-slate-900 border border-slate-300 shadow-xs hover:bg-slate-50 hover:border-slate-400',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-950 border border-transparent',
  danger:
    'bg-rose-600 text-white shadow-sm hover:bg-rose-700 active:bg-rose-800 border border-transparent',
};

const SIZE_CLASSES = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm gap-1.5 rounded-lg',
  md: 'min-h-10.5 px-4 py-2 text-sm gap-2 rounded-xl',
  lg: 'min-h-12 px-6 py-3 text-base gap-2.5 rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  to,
  href,
  className = '',
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold transition-colors duration-150 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60';
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;
  const combinedClass = `${baseClasses} ${variantClass} ${sizeClass} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={combinedClass} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={combinedClass} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={combinedClass}
      {...props}
    >
      {loading ? <Spinner size="sm" label="Working..." /> : null}
      {children}
    </button>
  );
}
