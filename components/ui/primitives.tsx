'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'icon';
}) {
  const variantCls =
    variant === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white border-red-700'
      : variant === 'secondary'
        ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-zinc-700'
        : variant === 'outline'
          ? 'bg-transparent hover:bg-zinc-900 text-zinc-100 border-zinc-700'
          : variant === 'ghost'
            ? 'bg-transparent hover:bg-zinc-900 text-zinc-300 border-transparent'
            : 'bg-indigo-600 hover:bg-indigo-500 text-white border-indigo-500';
  const sizeCls =
    size === 'sm'
      ? 'h-8 px-3 text-xs'
      : size === 'icon'
        ? 'h-8 w-8 p-0'
        : 'h-9 px-4 text-sm';

  return (
    <button
      {...props}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 rounded-lg border font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
        variantCls,
        sizeCls,
        className
      )}
    >
      {children}
    </button>
  );
}

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        'h-9 w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50',
        className
      )}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        'w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50',
        className
      )}
    />
  );
}

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('rounded-xl border border-zinc-800 bg-zinc-900/60 p-5', className)}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'indigo';
  className?: string;
}) {
  const cls =
    variant === 'success'
      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
      : variant === 'warning'
        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
        : variant === 'danger'
          ? 'bg-red-500/15 text-red-400 border-red-500/30'
          : variant === 'indigo'
            ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
            : 'bg-zinc-800 text-zinc-300 border-zinc-700';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
        cls,
        className
      )}
    >
      {children}
    </span>
  );
}
