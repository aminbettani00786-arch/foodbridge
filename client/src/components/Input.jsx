import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Input({
  label,
  id: providedId,
  as = 'input',
  type = 'text',
  floating = false,
  hint,
  error,
  required = false,
  className = '',
  containerClassName = '',
  children,
  placeholder,
  value,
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

  if (floating && as === 'input') {
    const hasValue = value !== undefined && value !== null && String(value).length > 0;
    const floatingInputClasses = `peer w-full rounded-2xl border bg-[#FFFDF8] px-4 pt-6 pb-2 text-base text-[#1B1B18] placeholder-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 min-h-14 ${
      isPasswordField ? 'pr-12' : ''
    } ${
      error
        ? 'border-[#E4572E] focus-visible:outline-[#E4572E]'
        : 'border-[#D8D0BE] hover:border-[#B6AC96] focus-visible:border-[#1F3D2B] focus-visible:outline-[#1F3D2B]'
    } ${className}`.trim();

    return (
      <div className={`flex flex-col gap-1.5 ${containerClassName}`.trim()}>
        <div className="relative">
          <input
            id={inputId}
            type={resolvedType}
            required={required}
            value={value}
            placeholder={placeholder || label || ' '}
            aria-describedby={describedBy}
            aria-invalid={error ? 'true' : undefined}
            className={floatingInputClasses}
            {...props}
          />
          {label ? (
            <label
              htmlFor={inputId}
              className={`pointer-events-none absolute left-4 origin-left transition-all duration-150 ${
                hasValue
                  ? 'top-2 text-xs font-semibold text-[#1F3D2B]'
                  : 'top-1/2 -translate-y-1/2 text-sm text-[#57564E] peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-xs peer-focus:font-semibold peer-focus:text-[#1F3D2B] peer-[:not(:placeholder-shown)]:top-2 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:text-[#1F3D2B]'
              }`}
            >
              {label}
              {required ? (
                <span aria-hidden="true" className="ml-0.5 text-[#E4572E]">
                  *
                </span>
              ) : null}
            </label>
          ) : null}

          {isPasswordField ? (
            <button
              type="button"
              aria-pressed={showPassword}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-xl p-2 text-[#57564E] transition-colors hover:bg-[#F3EBDA] hover:text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Eye aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </div>

        {hint ? (
          <p id={hintId} className="text-xs text-[#57564E]">
            {hint}
          </p>
        ) : null}

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-[#B83B17]">
            {error}
          </p>
        ) : null}
      </div>
    );
  }

  const baseControlClasses = `w-full rounded-2xl border bg-[#FFFDF8] px-4 py-2.5 text-base text-[#1B1B18] placeholder:text-[#6E6C62] transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 ${
    as === 'textarea' ? 'min-h-24 resize-y' : 'min-h-12'
  } ${isPasswordField ? 'pr-12' : ''} ${
    error
      ? 'border-[#E4572E] focus-visible:outline-[#E4572E]'
      : 'border-[#D8D0BE] hover:border-[#B6AC96] focus-visible:border-[#1F3D2B] focus-visible:outline-[#1F3D2B]'
  } ${className}`.trim();

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`.trim()}>
      {label ? (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#1B1B18]"
        >
          {label}
          {required ? (
            <span aria-hidden="true" className="ml-0.5 text-[#E4572E]">
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {hint ? (
        <p id={hintId} className="text-xs text-[#57564E]">
          {hint}
        </p>
      ) : null}

      {as === 'textarea' ? (
        <textarea
          id={inputId}
          required={required}
          value={value}
          placeholder={placeholder}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : undefined}
          className={baseControlClasses}
          {...props}
        />
      ) : as === 'select' ? (
        <select
          id={inputId}
          required={required}
          value={value}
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
            value={value}
            placeholder={placeholder}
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
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-xl p-2 text-[#57564E] transition-colors hover:bg-[#F3EBDA] hover:text-[#1B1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F3D2B]"
            >
              {showPassword ? (
                <EyeOff aria-hidden="true" className="h-4 w-4" />
              ) : (
                <Eye aria-hidden="true" className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </div>
      )}

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-[#B83B17]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
