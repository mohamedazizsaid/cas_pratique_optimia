'use client';
import gsap from 'gsap';
import { D } from '../tokens';

interface FlyDocumentOpts {
  from: HTMLElement;
  to: HTMLElement;
  label: string;
  layer: HTMLElement;
}

export function flyDocument(opts: FlyDocumentOpts): gsap.core.Timeline {
  const a = opts.from.getBoundingClientRect();
  const b = opts.to.getBoundingClientRect();
  const start = { x: a.left + a.width / 2, y: a.top + a.height / 2 };
  const end = { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  const peak = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - 140 };

  const chip = document.createElement('div');
  chip.className = 'fly-chip';
  chip.textContent = opts.label;
  opts.layer.appendChild(chip);

  gsap.set(chip, {
    x: start.x,
    y: start.y,
    xPercent: -50,
    yPercent: -50,
    transformPerspective: 900,
  });

  return gsap
    .timeline({ onComplete: () => chip.remove() })
    .to(
      chip,
      {
        motionPath: { path: [start, peak, end], curviness: 1.2 },
        duration: D.scene,
        ease: 'seuilInOut',
      },
      0
    )
    .fromTo(
      chip,
      { rotationX: -25, scale: 0.6 },
      { rotationX: 0, scale: 1, duration: D.scene * 0.5, ease: 'seuil' },
      0
    )
    .to(chip, { scale: 0.8, autoAlpha: 0, duration: 0.25 }, D.scene - 0.25)
    .fromTo(
      opts.to,
      { scale: 1 },
      { scale: 1.04, yoyo: true, repeat: 1, duration: 0.15 },
      D.scene - 0.1
    );
}
