'use client';
import { RefObject } from 'react';
import { gsap, useGSAP } from './register';
import { PERSPECTIVE, TILT } from './tokens';

export function useTilt(ref: RefObject<HTMLElement | null>, max = TILT.card) {
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(
        '(hover: hover) and (prefers-reduced-motion: no-preference)',
        () => {
          gsap.set(el, {
            transformPerspective: PERSPECTIVE.card,
            transformStyle: 'preserve-3d',
          });
          const rx = gsap.quickTo(el, 'rotationX', { duration: 0.4, ease: 'power3.out' });
          const ry = gsap.quickTo(el, 'rotationY', { duration: 0.4, ease: 'power3.out' });
          const z = gsap.quickTo(el, 'z', { duration: 0.4, ease: 'power3.out' });

          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            ry(px * max * 2);
            rx(-py * max * 2);
            z(30);
          };
          const leave = () => {
            rx(0);
            ry(0);
            z(0);
          };

          el.addEventListener('pointermove', move);
          el.addEventListener('pointerleave', leave);
          return () => {
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerleave', leave);
          };
        }
      );
      return () => mm.revert();
    },
    { scope: ref }
  );
}
