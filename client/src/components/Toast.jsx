import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TONE_STYLES = {
  success: {
    container: 'border-[#4C9A57]/40 bg-[#FFFDF8] text-[#1B1B18]',
    iconWrap: 'bg-[#4C9A57]/15 text-[#1F3D2B]',
    Icon: CheckCircle2,
    label: 'Success',
  },
  error: {
    container: 'border-[#E4572E]/45 bg-[#FFFDF8] text-[#1B1B18]',
    iconWrap: 'bg-[#E4572E]/15 text-[#B83B17]',
    Icon: AlertCircle,
    label: 'Error',
  },
  warning: {
    container: 'border-[#F2A33A]/50 bg-[#FFFDF8] text-[#1B1B18]',
    iconWrap: 'bg-[#F2A33A]/20 text-[#8A5408]',
    Icon: AlertTriangle,
    label: 'Warning',
  },
  info: {
    container: 'border-[#D8D0BE] bg-[#FFFDF8] text-[#1B1B18]',
    iconWrap: 'bg-[#F3EBDA] text-[#1F3D2B]',
    Icon: Info,
    label: 'Notice',
  },
};

function ToastItem({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false);
  const tone = TONE_STYLES[toast.type] ?? TONE_STYLES.info;
  const Icon = tone.Icon;

  useEffect(() => {
    if (!toast.duration || toast.duration <= 0 || paused) return;
    const timer = setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, paused, onDismiss]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={`toast-enter pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border p-4 shadow-editorial-lg ${tone.container}`}
    >
      <span
        className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${tone.iconWrap}`}
      >
        <Icon aria-hidden="true" className="h-4 w-4" />
      </span>

      <div className="min-w-0 flex-1">
        {toast.title ? (
          <p className="text-sm font-semibold text-[#1B1B18]">{toast.title}</p>
        ) : null}
        <p className="text-sm text-[#57564E]">{toast.message}</p>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss ${tone.label.toLowerCase()} notification`}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#57564E] transition-colors hover:bg-[#F3EBDA] hover:text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const nextIdRef = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4500 }) => {
      const id = nextIdRef.current++;
      setToasts((prev) => [...prev, { id, title, message, type, duration }]);

      const spokenText = title ? `${title}. ${message}` : message;
      if (typeof document !== 'undefined' && typeof document.ariaNotify === 'function') {
        document.ariaNotify(spokenText);
      } else {
        setAnnouncement(spokenText);
      }
      return id;
    },
    []
  );

  const api = useMemo(() => {
    const fn = (opts) => addToast(opts);
    fn.success = (message, title) => addToast({ type: 'success', message, title });
    fn.error = (message, title) => addToast({ type: 'error', message, title });
    fn.warning = (message, title) => addToast({ type: 'warning', message, title });
    fn.info = (message, title) => addToast({ type: 'info', message, title });
    fn.dismiss = dismiss;
    return fn;
  }, [addToast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}

      <p className="visually-hidden">Notification announcements</p>
      <div aria-live="polite" aria-atomic="true" className="visually-hidden">
        {announcement}
      </div>

      <div
        role="region"
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 bottom-20 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5 md:bottom-5"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

export default ToastProvider;
