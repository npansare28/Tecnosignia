import React, { useState } from 'react';
import { getAvatarTone, getInitials } from '../utils/formatters';

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export default function Avatar({ name, src, size = 'md', className = '' }) {
  const [imgError, setImgError] = useState(false);
  const sizeCls = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={name || 'Student avatar'}
        onError={() => setImgError(true)}
        className={`${sizeCls} shrink-0 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${sizeCls} ${getAvatarTone(name)} flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight ring-1 ring-black/5 dark:ring-white/10 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
