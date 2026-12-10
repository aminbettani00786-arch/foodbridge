const STATUS_CONFIG = {
  urgent: {
    label: 'Urgent',
    classes: 'bg-red-50 text-red-700 border-red-200',
    dot: 'bg-red-600',
  },
  soon: {
    label: 'Soon',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  fresh: {
    label: 'Fresh',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  expired: {
    label: 'Expired',
    classes: 'bg-slate-100 text-slate-700 border-slate-300',
    dot: 'bg-slate-500',
  },
  available: {
    label: 'Available',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  claimed: {
    label: 'Claimed',
    classes: 'bg-sky-50 text-sky-800 border-sky-200',
    dot: 'bg-sky-600',
  },
  collected: {
    label: 'Collected',
    classes: 'bg-teal-50 text-teal-800 border-teal-200',
    dot: 'bg-teal-600',
  },
  success: {
    label: 'Success',
    classes: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  warning: {
    label: 'Warning',
    classes: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  danger: {
    label: 'Alert',
    classes: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-600',
  },
  neutral: {
    label: 'Status',
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
  },
};

export default function StatusBadge({
  status = 'neutral',
  label,
  showDot = true,
  className = '',
}) {
  const key = String(status).toLowerCase();
  const config = STATUS_CONFIG[key] ?? STATUS_CONFIG.neutral;
  const text = label ?? config.label;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${config.classes} ${className}`.trim()}
    >
      {showDot ? (
        <span
          aria-hidden="true"
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${config.dot}`}
        />
      ) : null}
      <span>{text}</span>
    </span>
  );
}
