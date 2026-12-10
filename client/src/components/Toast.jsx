import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

const ToastContext = createContext(null);

const TONE_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-900',
    iconWrap: 'bg-emerald-100 text-emerald-700',
    label: 'Success',
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-900',
    iconWrap: 'bg-rose-100 text-rose-700',
    label: 'Error',
  },
  warning: {
    container: 'border-amber-200 bg-white text-slate-900',
    iconWrap: 'bg-amber-100 text-amber-700',
    label: 'Warning',
  },
  info: {
    container: 'border-slate-200 bg-white text-slate-900',
    iconWrap: 'bg-slate-100 text-slate-700',
    label: 'Notice',
  },
};

function ToastIcon({ type }) {
  if (type === 'success') {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path
          fillRule="evenodd"
          d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.2 7.25a1 1 0 0 1-1.42-.004L3.29 9.15a1 1 0 1 1 1.42-1.41l4.09 4.115 6.49-6.535a1 1 0 0 1 1.414-.03Z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  if (type === 'error' || type === 'warning') {
    return (
      <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
        <path
          fillRule="evenodd"
          d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm-.75-11.5a.75.75 0 0 1 1.5 0v4.25a.75.75 0 0 1-1.5 0V6.5Zm.75 7.75a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
          clipRule="evenodd"
        />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
      <path
        fillRule="evenodd"
        d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function ToastItem({ toast, onDismiss }) {
  const [paused, setPaused] = useState(false);
  const tone = TONE_STYLES[toast.type] ?? TONE_STYLES.info;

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
      className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-4 shadow-lg shadow-slate-900/10 ${tone.container}`}
    >
      <span
        className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${tone.iconWrap}`}
      >
        <ToastIcon type={toast.type} />
      </span>

      <div className="min-w-0 flex-1">
        {toast.title ? (
          <p className="text-sm font-semibold text-slate-950">{toast.title}</p>
        ) : null}
        <p className="text-sm text-slate-600">{toast.message}</p>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss ${tone.label.toLowerCase()} notification`}
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
          <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
        </svg>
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
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2.5"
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
