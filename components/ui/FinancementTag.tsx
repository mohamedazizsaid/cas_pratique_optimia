'use client';
import React, { useRef } from 'react';
import clsx from 'clsx';
import { Home, CreditCard, Briefcase, Check } from 'lucide-react';
import type { FinancementType } from '../../lib/domain/types';
import { FINANCEMENT_META, FINANCEMENT_TYPES } from '../../lib/domain/financement';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';

const TYPE_STYLES: Record<
  FinancementType,
  {
    badge: string;
    activeCard: string;
    iconBg: string;
    bar: string;
    Icon: React.ComponentType<{ size?: number; className?: string }>;
  }
> = {
  immobilier: {
    badge: 'bg-lagon-pale text-lagon border-lagon/30',
    activeCard: 'border-lagon bg-lagon-pale/35 shadow-sm ring-1 ring-lagon/25',
    iconBg: 'bg-lagon text-papier',
    bar: 'bg-lagon',
    Icon: Home,
  },
  consommation: {
    badge: 'bg-amber-50 text-ambre border-ambre/30',
    activeCard: 'border-ambre bg-amber-50/70 shadow-sm ring-1 ring-ambre/25',
    iconBg: 'bg-ambre text-papier',
    bar: 'bg-ambre',
    Icon: CreditCard,
  },
  professionnel: {
    badge: 'bg-slate-100 text-encre border-encre/25',
    activeCard: 'border-encre bg-slate-100/80 shadow-sm ring-1 ring-encre/20',
    iconBg: 'bg-encre text-papier',
    bar: 'bg-encre',
    Icon: Briefcase,
  },
};

interface FinancementBadgeProps {
  type?: FinancementType;
  compact?: boolean;
  className?: string;
}

export function FinancementBadge({
  type = 'immobilier',
  compact = false,
  className,
}: FinancementBadgeProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const prevType = useRef<FinancementType>(type);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!ref.current || reducedMotion) return;
      if (prevType.current !== type) {
        gsap.fromTo(
          ref.current,
          { scale: 0.9, y: -3 },
          { scale: 1, y: 0, duration: D.base, ease: E.confirm, clearProps: 'transform' }
        );
        prevType.current = type;
      }
    },
    { scope: ref, dependencies: [type, reducedMotion] }
  );

  const meta = FINANCEMENT_META[type];
  const style = TYPE_STYLES[type];
  const Icon = style.Icon;

  return (
    <span
      ref={ref}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap transition-colors',
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs',
        style.badge,
        className
      )}
    >
      <Icon size={compact ? 11 : 13} className="shrink-0" />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
}

interface FinancementSelectorProps {
  value: FinancementType;
  onChange: (next: FinancementType) => void;
  variant?: 'cards' | 'pills';
  className?: string;
}

export function FinancementSelector({
  value,
  onChange,
  variant = 'cards',
  className,
}: FinancementSelectorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!containerRef.current || reducedMotion) return;
      const activeEl = containerRef.current.querySelector('[data-active="true"]');
      const activeIcon = activeEl?.querySelector('[data-icon="true"]');
      if (activeEl) {
        gsap.fromTo(
          activeEl,
          { scale: 0.985 },
          { scale: 1, duration: D.base, ease: E.confirm, clearProps: 'transform' }
        );
      }
      if (activeIcon) {
        gsap.fromTo(
          activeIcon,
          { scale: 0.8, rotate: -6 },
          { scale: 1, rotate: 0, duration: D.base, ease: E.confirm, clearProps: 'transform' }
        );
      }
    },
    { scope: containerRef, dependencies: [value, reducedMotion] }
  );

  if (variant === 'pills') {
    return (
      <div
        ref={containerRef}
        className={clsx('flex flex-wrap items-center gap-1.5', className)}
        role="radiogroup"
        aria-label="Type de financement"
      >
        {FINANCEMENT_TYPES.map((type) => {
          const meta = FINANCEMENT_META[type];
          const style = TYPE_STYLES[type];
          const Icon = style.Icon;
          const active = value === type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={active}
              data-active={active}
              onClick={() => onChange(type)}
              className={clsx(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all cursor-pointer',
                active
                  ? style.badge + ' shadow-xs'
                  : 'border-trait bg-papier text-encre-60 hover:text-encre hover:bg-brume'
              )}
            >
              <span data-icon="true" className="inline-flex">
                <Icon size={13} />
              </span>
              <span>{meta.shortLabel}</span>
              {active && <Check size={12} className="ml-0.5" />}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={clsx('grid grid-cols-1 sm:grid-cols-3 gap-3', className)}
      role="radiogroup"
      aria-label="Type de financement"
    >
      {FINANCEMENT_TYPES.map((type) => {
        const meta = FINANCEMENT_META[type];
        const style = TYPE_STYLES[type];
        const Icon = style.Icon;
        const active = value === type;
        return (
          <button
            key={type}
            type="button"
            role="radio"
            aria-checked={active}
            data-active={active}
            onClick={() => onChange(type)}
            className={clsx(
              'relative overflow-hidden text-left p-3.5 rounded-[var(--r-md)] border transition-all cursor-pointer flex flex-col gap-2',
              active
                ? style.activeCard
                : 'border-trait bg-papier hover:border-encre/30 hover:bg-brume/40'
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                data-icon="true"
                className={clsx(
                  'w-8 h-8 rounded-[var(--r-sm)] flex items-center justify-center transition-colors',
                  active ? style.iconBg : 'bg-brume text-encre-60'
                )}
              >
                <Icon size={16} />
              </span>
              <span className="text-[11px] font-semibold num text-encre-60">
                ~{(meta.tauxIndicatif * 100).toFixed(2).replace('.', ',')}&nbsp;%
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-encre leading-snug">{meta.label}</p>
              <p className="text-[11px] text-encre-60 leading-snug mt-0.5 line-clamp-2">
                {meta.description}
              </p>
            </div>
            <div
              className={clsx(
                'absolute bottom-0 left-0 right-0 h-0.5 transition-opacity duration-300',
                style.bar,
                active ? 'opacity-100' : 'opacity-0'
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
