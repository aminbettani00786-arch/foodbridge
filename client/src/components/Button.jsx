import { Link } from 'react-router-dom';
import Spinner from './Spinner.jsx';

const VARIANT_CLASSES = {
  primary:
    'bg-[#1F3D2B] text-[#FAF5EA] border border-[#1F3D2B] shadow-editorial hover:bg-[#172F21] hover:-translate-y-0.5',
  accent:
    'bg-[#F2A33A] text-[#1B1B18] border border-[#E59528] shadow-editorial hover:bg-[#E79528] hover:-translate-y-0.5',
  secondary:
    'bg-[#4C9A57]/15 text-[#1F3D2B] border border-[#4C9A57]/35 hover:bg-[#4C9A57]/25 hover:-translate-y-0.5',
  outline:
    'bg-[#FFFDF8] text-[#1B1B18] border border-[#D8D0BE] shadow-xs hover:border-[#1F3D2B] hover:bg-white hover:-translate-y-0.5',
  ghost:
    'bg-transparent text-[#1B1B18] border border-transparent hover:bg-[#EFE8D8]',
  danger:
    'bg-[#E4572E] text-white border border-[#E4572E] shadow-xs hover:bg-[#CC4720] hover:-translate-y-0.5',
};

const SIZE_CLASSES = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm gap-1.5 rounded-xl',
  md: 'min-h-11 px-5 py-2.5 text-sm gap-2 rounded-2xl',
  lg: 'min-h-13 px-7 py-3.5 text-base gap-2.5 rounded-2xl',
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
    'inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 cursor-pointer select-none active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0';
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
      {loading ? <Spinner size="sm" label="Working..." className="text-current" /> : null}
      {children}
    </button>
  );
}
