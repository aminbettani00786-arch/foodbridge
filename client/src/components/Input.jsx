import { useId, useState } from 'react';

export default function Input({
  label,
  id: providedId,
  as = 'input',
  type = 'text',
  hint,
  error,
  required = false,
  className = '',
  containerClassName = '',
  children,
  ...props
}) {
  const generatedId = useId();
  const inputId = providedId ?? generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const [showPassword, setShowPassword] = useState(false);
  const isPasswordField = as === 'input' && type === 'password';
  const resolvedType = isPasswordField && showPassword ? 'text' : type;

  const baseControlClasses = `w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 ${
    as === 'textarea' ? 'min-h-24 resize-y' : 'min-h-12'
  } ${isPasswordField ? 'pr-16' : ''} ${
    error
      ? 'border-rose-500 focus-visible:outline-rose-600'
      : 'border-slate-300 hover:border-slate-400 focus-visible:border-emerald-700 focus-visible:outline-emerald-700'
  } ${className}`.trim();

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`.trim()}>
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-slate-800"
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-rose-600">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {hint ? (
        <p id={hintId} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : undefined}
          className={baseControlClasses}
          {...props}
        />
      ) : as === 'select' ? (
        <select
          id={inputId}
          required={required}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : undefined}
          className={baseControlClasses}
          {...props}
        >
          {children}
        </select>
      ) : (
        <div className="relative">
          <input
            id={inputId}
            type={resolvedType}
            required={required}
            aria-describedby={describedBy}
            aria-invalid={error ? 'true' : undefined}
            className={baseControlClasses}
            {...props}
          />
          {isPasswordField ? (
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          ) : null}
        </div>
      )}

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
