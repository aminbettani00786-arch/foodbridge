const VARIANT_CLASSES = {
  default: 'bg-white border border-slate-200/90 text-slate-900 shadow-xs',
  elevated: 'bg-white border border-slate-200/80 text-slate-900 shadow-lg shadow-slate-900/5',
  tinted: 'bg-emerald-50/70 border border-emerald-200 text-emerald-950 shadow-xs',
  dark: 'bg-emerald-950 border border-emerald-800/80 text-white shadow-sm',
};

const PADDING_CLASSES = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export default function Card({
  as: Component = 'article',
  variant = 'default',
  padding = 'md',
  hoverable = false,
  className = '',
  children,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.default;
  const paddingClass = PADDING_CLASSES[padding] ?? PADDING_CLASSES.md;
  const hoverClass = hoverable
    ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300/80'
    : '';

  return (
    <Component
      className={`rounded-2xl ${variantClass} ${paddingClass} ${hoverClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
