import React from 'react';
import clsx from 'clsx';

const AVATAR_COLORS = [
  'bg-lagon-pale text-lagon',
  'bg-amber-100 text-ambre',
  'bg-green-100 text-sauge',
  'bg-purple-100 text-purple-700',
  'bg-red-100 text-brique',
  'bg-blue-100 text-blue-700',
];

function getInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

function getColorIndex(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash) % AVATAR_COLORS.length;
}

interface AvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-base' };

export function Avatar({ name, size = 'md', className }: AvatarProps) {
  const colorClass = AVATAR_COLORS[getColorIndex(name)];
  return (
    <span
      className={clsx(
        'inline-flex items-center justify-center rounded-full font-semibold shrink-0',
        colorClass,
        sizeStyles[size],
        className
      )}
      aria-label={name}
      title={name}
    >
      {getInitials(name)}
    </span>
  );
}
