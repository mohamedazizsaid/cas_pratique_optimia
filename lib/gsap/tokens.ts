export const D = {
  micro: 0.18,
  base: 0.35,
  enter: 0.6,
  scene: 1.1,
  hero: 1.6,
} as const;

export const E = {
  out: 'seuil',
  inOut: 'seuilInOut',
  settle: 'power3.out',
  confirm: 'back.out(1.6)',
  linear: 'none',
} as const;

export const PERSPECTIVE = { stage: 1200, ribbon: 900, card: 700 } as const;

export const Z = { layer: 24, device: 60 } as const;

export const TILT = { card: 6, device: 16, parallax: 4 } as const;
