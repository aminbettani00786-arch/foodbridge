import { Loader2 } from 'lucide-react';

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
};

export default function Spinner({
  size = 'md',
  label = 'Loading...',
  className = '',
}) {
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md;

  return (
    <span
      role="status"
      className={`inline-flex items-center justify-center text-[#1F3D2B] ${className}`.trim()}
    >
      <Loader2
        aria-hidden="true"
        className={`animate-spin ${sizeClass}`}
      />
      <span className="visually-hidden">{label}</span>
    </span>
  );
}
