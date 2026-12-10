const VARIANT_CLASSES = {
  default: 'bg-[#FFFDF8] border border-[#E5DEC9] text-[#1B1B18] shadow-editorial',
  elevated: 'bg-white border border-[#E5DEC9] text-[#1B1B18] shadow-editorial-lg',
  tinted: 'bg-[#F3EBDA] border border-[#DFD4BC] text-[#1B1B18] shadow-editorial',
  forest: 'bg-[#1F3D2B] border border-[#2C543B] text-[#FAF5EA] shadow-editorial-lg',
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
    ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial-lg hover:border-[#4C9A57]/45'
    : '';

  return (
    <Component
      className={`rounded-[20px] ${variantClass} ${paddingClass} ${hoverClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
