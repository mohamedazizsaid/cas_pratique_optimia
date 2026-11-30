import React from 'react';
import clsx from 'clsx';

interface FieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function Field({ label, htmlFor, error, hint, required, children, className }: FieldProps) {
  return (
    <div className={clsx('flex flex-col gap-1', className)}>
      <label
        htmlFor={htmlFor}
        className="text-sm font-medium text-encre-80"
      >
        {label}
        {required && <span className="text-brique ml-1" aria-hidden>*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-encre-60">{hint}</p>}
      {error && (
        <p className="text-xs text-brique" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
