'use client';
import React from 'react';
import clsx from 'clsx';
import * as RadixTooltip from '@radix-ui/react-tooltip';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  disabledReason?: string;
  loading?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  type?: 'button' | 'submit';
  'aria-label'?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-lagon text-white hover:bg-lagon-fonce',
  secondary:
    'border border-encre text-encre hover:bg-brume',
  ghost: 'text-encre-80 hover:bg-brume',
  danger: 'bg-brique text-white hover:opacity-90',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  disabled = false,
  disabledReason,
  loading = false,
  onClick,
  children,
  className,
  type = 'button',
  'aria-label': ariaLabel,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const btn = (
    <button
      type={type}
      aria-label={ariaLabel}
      aria-disabled={isDisabled ? 'true' : undefined}
      onClick={isDisabled ? undefined : onClick}
      className={clsx(
        'inline-flex items-center justify-center rounded-[var(--r-sm)] font-medium transition-all duration-[120ms]',
        'active:scale-[.98] focus-visible:outline-none focus-visible:shadow-[var(--focus)]',
        variantStyles[variant],
        sizeStyles[size],
        isDisabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  );

  if (isDisabled && disabledReason) {
    return (
      <RadixTooltip.Provider delayDuration={300}>
        <RadixTooltip.Root>
          <RadixTooltip.Trigger asChild>{btn}</RadixTooltip.Trigger>
          <RadixTooltip.Portal>
            <RadixTooltip.Content
              side="top"
              className="bg-encre text-white text-xs rounded-[var(--r-sm)] px-3 py-1.5 max-w-[240px] leading-snug z-50"
            >
              {disabledReason}
              <RadixTooltip.Arrow className="fill-encre" />
            </RadixTooltip.Content>
          </RadixTooltip.Portal>
        </RadixTooltip.Root>
      </RadixTooltip.Provider>
    );
  }

  return btn;
}
