import {
  AlertCircle,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  Flame,
  Leaf,
  Sprout,
  XCircle,
} from 'lucide-react';

const STATUS_CONFIG = {
  urgent: {
    label: 'Urgent',
    classes: 'bg-[#E4572E]/14 text-[#B83B17] border-[#E4572E]/40',
    Icon: Flame,
    pulseDot: true,
  },
  soon: {
    label: 'Soon',
    classes: 'bg-[#F2A33A]/20 text-[#8A5408] border-[#F2A33A]/45',
    Icon: Clock,
  },
  fresh: {
    label: 'Fresh',
    classes: 'bg-[#4C9A57]/15 text-[#1F3D2B] border-[#4C9A57]/35',
    Icon: Leaf,
  },
  expired: {
    label: 'Expired',
    classes: 'bg-[#E8E4DA] text-[#57564E] border-[#CFC9BA]',
    Icon: XCircle,
  },
  available: {
    label: 'Available',
    classes: 'bg-[#4C9A57]/16 text-[#1F3D2B] border-[#4C9A57]/40',
    Icon: Sprout,
  },
  claimed: {
    label: 'Claimed',
    classes: 'bg-[#F2A33A]/22 text-[#7D4B05] border-[#F2A33A]/50',
    Icon: BookmarkCheck,
  },
  collected: {
    label: 'Collected',
    classes: 'bg-[#E8E4DA] text-[#4E4C45] border-[#CFC9BA]',
    Icon: CheckCircle2,
  },
  success: {
    label: 'Success',
    classes: 'bg-[#4C9A57]/15 text-[#1F3D2B] border-[#4C9A57]/35',
    Icon: CheckCircle2,
  },
  warning: {
    label: 'Notice',
    classes: 'bg-[#F2A33A]/20 text-[#8A5408] border-[#F2A33A]/45',
    Icon: AlertCircle,
  },
  danger: {
    label: 'Alert',
    classes: 'bg-[#E4572E]/14 text-[#B83B17] border-[#E4572E]/40',
    Icon: AlertCircle,
  },
  neutral: {
    label: 'Status',
    classes: 'bg-[#E8E4DA] text-[#57564E] border-[#CFC9BA]',
    Icon: Leaf,
  },
};

export default function StatusBadge({
  status = 'neutral',
  label,
  showIcon = true,
  pulse = false,
  className = '',
}) {
  const key = String(status).toLowerCase();
  const config = STATUS_CONFIG[key] ?? STATUS_CONFIG.neutral;
  const text = label ?? config.label;
  const Icon = config.Icon;
  const shouldPulse = pulse || config.pulseDot;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight ${config.classes} ${className}`.trim()}
    >
      {shouldPulse ? (
        <span
          aria-hidden="true"
          className="urgent-pulse inline-block h-2 w-2 shrink-0 rounded-full bg-[#E4572E]"
        />
      ) : showIcon ? (
        <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
      ) : null}
      <span>{text}</span>
    </span>
  );
}
