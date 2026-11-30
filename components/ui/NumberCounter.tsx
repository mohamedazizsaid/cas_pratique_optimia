'use client';
import React, { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsap/register';
import { useReducedMotion } from '../../lib/gsap/useReducedMotion';
import { formatEuros } from '../../lib/format';

interface NumberCounterProps {
  value: number;
  format?: 'euros' | 'pct' | 'number';
  duration?: number;
  className?: string;
}

export function NumberCounter({ value, format = 'euros', duration = 0.9, className }: NumberCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  const formatValue = (n: number): string => {
    if (format === 'euros') return formatEuros(n);
    if (format === 'pct')
      return new Intl.NumberFormat('fr-FR', { style: 'percent', minimumFractionDigits: 1 }).format(n);
    return new Intl.NumberFormat('fr-FR').format(Math.round(n));
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      el.textContent = formatValue(value);
      return;
    }
    const obj = { val: 0 };
    const tween = gsap.to(obj, {
      val: value,
      duration,
      ease: 'seuil',
      onUpdate: () => {
        el.textContent = formatValue(obj.val);
      },
      onComplete: () => {
        el.textContent = formatValue(value);
      },
    });
    return () => { tween.kill(); };
  }, [value, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <span ref={ref} className={className}>
      {formatValue(value)}
    </span>
  );
}
