'use client';
import React, { useRef } from 'react';
import clsx from 'clsx';
import { Smartphone, Monitor } from 'lucide-react';
import { gsap, useGSAP } from '../../lib/gsap/register';
import { D, E } from '../../lib/gsap/tokens';

interface DeviceToggleProps {
  device: 'phone' | 'web';
  onChange: (device: 'phone' | 'web') => void;
  reducedMotion?: boolean;
  label?: string;
}

export function DeviceToggle({
  device,
  onChange,
  reducedMotion = false,
  label = 'Format affichage',
}: DeviceToggleProps) {
  const thumbRef = useRef<HTMLSpanElement>(null);
  const isPhone = device === 'phone';

  useGSAP(
    () => {
      if (!thumbRef.current) return;
      if (reducedMotion) {
        gsap.set(thumbRef.current, { x: isPhone ? 0 : 28 });
        return;
      }
      gsap.to(thumbRef.current, {
        x: isPhone ? 0 : 28,
        duration: D.micro,
        ease: E.out,
      });
    },
    { dependencies: [isPhone, reducedMotion] }
  );

  return (
    <label
      className="inline-flex items-center gap-1.5 cursor-pointer select-none"
      title={isPhone ? 'Passer en vue PC' : 'Passer en vue Téléphone'}
    >
      <input
        type="checkbox"
        checked={isPhone}
        onChange={(e) => onChange(e.target.checked ? 'phone' : 'web')}
        aria-label={`${label} (${isPhone ? 'Téléphone' : 'PC'})`}
        className="sr-only"
      />
      <span
        className={clsx(
          'relative inline-flex items-center w-[60px] h-7 rounded-full p-0.5 border transition-colors',
          'bg-papier border-trait shadow-xs hover:border-lagon/50'
        )}
      >
        <span
          ref={thumbRef}
          aria-hidden
          className="absolute left-0.5 top-0.5 w-[26px] h-[22px] rounded-full bg-lagon shadow-xs"
        />
        <span
          className={clsx(
            'relative z-10 w-[26px] h-[22px] flex items-center justify-center transition-colors',
            isPhone ? 'text-white' : 'text-encre-60'
          )}
        >
          <Smartphone size={13} />
        </span>
        <span
          className={clsx(
            'relative z-10 w-[26px] h-[22px] flex items-center justify-center ml-0.5 transition-colors',
            !isPhone ? 'text-white' : 'text-encre-60'
          )}
        >
          <Monitor size={13} />
        </span>
      </span>
    </label>
  );
}
