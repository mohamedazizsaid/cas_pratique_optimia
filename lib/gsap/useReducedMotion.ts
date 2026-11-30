'use client';
import { useSyncExternalStore } from 'react';

const getMediaQuery = () =>
  typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

const subscribe = (cb: () => void) => {
  const mq = getMediaQuery();
  mq?.addEventListener('change', cb);
  return () => mq?.removeEventListener('change', cb);
};

const getSnapshot = () => getMediaQuery()?.matches ?? false;
const getServerSnapshot = () => false;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
