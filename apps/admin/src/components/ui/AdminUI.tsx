'use client';

import React, { useEffect } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Search,
  X,
} from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumbs?: string[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-4 mb-6">
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-slate-500 mb-1 flex items-center gap-1.5">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb}>
                {idx > 0 && <span aria-hidden="true">/</span>}
                <span className={idx === breadcrumbs.length - 1 ? 'text-slate-700' : ''}>{crumb}</span>
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1220]">{title}</h1>
        {subtitle && <p className="text-sm text-slate-600 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function MetricCard({
  label,
  value,
  subtext,
  tone = 'neutral',
  onClick,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  tone?: 'neutral' | 'primary' | 'success' | 'warning';
  onClick?: () => void;
}) {
  const accent =
    tone === 'primary'
      ? 'border-l-4 border-l-blue-600'
      : tone === 'success'
      ? 'border-l-4 border-l-emerald-700'
      : tone === 'warning'
      ? 'border-l-4 border-l-amber-600'
      : '';

  const content = (
    <>
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1.5 text-2xl font-semibold text-[#0B1220] tabular-nums">{value}</div>
      {subtext && <div className="mt-1 text-xs text-slate-600">{subtext}</div>}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full text-left bg-white border border-slate-200 rounded-lg p-4 transition-colors hover:border-blue-300 hover:bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-blue-600 ${accent}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`bg-white border border-slate-200 rounded-lg p-4 ${accent}`}>
      {content}
    </div>
  );
}

const STATUS_STYLE_MAP: Record<string, string> = {
  PAID: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COMPLETE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  DONE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  ACCEPTED: 'bg-blue-50 text-blue-800 border-blue-200',
  CONFIRMED: 'bg-blue-50 text-blue-800 border-blue-200',
  ASSIGNED: 'bg-blue-50 text-blue-800 border-blue-200',
  SENT: 'bg-blue-50 text-blue-800 border-blue-200',
  READY: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  IN_PROGRESS: 'bg-amber-50 text-amber-800 border-amber-200',
  ISSUED: 'bg-amber-50 text-amber-800 border-amber-200',
  PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  NEW: 'bg-slate-100 text-slate-800 border-slate-200',
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  LOGGED_ONLY: 'bg-slate-100 text-slate-700 border-slate-200',
  CANCELLED: 'bg-red-50 text-red-800 border-red-200',
  FAILED: 'bg-red-50 text-red-800 border-red-200',
};

export function StatusBadge({ status, label }: { status?: string | null; label?: string }) {
  const key = (status || 'UNKNOWN').toUpperCase();
  const style = STATUS_STYLE_MAP[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border whitespace-nowrap ${style}`}>
      {label || key.replace(/_/g, ' ')}
    </span>
  );
}

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters,
  rightSlot,
}: {
  searchValue: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-white border border-slate-200 rounded-lg p-3 mb-4">
      <div className="flex flex-1 flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
          />
        </div>
        {filters}
      </div>
      {rightSlot && <div className="flex items-center gap-2">{rightSlot}</div>}
    </div>
  );
}

export function TableContainer({
  children,
  page,
  totalPages,
  totalItems,
  onPageChange,
}: {
  children: React.ReactNode;
  page?: number;
  totalPages?: number;
  totalItems?: number;
  onPageChange?: (nextPage: number) => void;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">{children}</div>
      {typeof page === 'number' && typeof totalPages === 'number' && totalPages > 1 && onPageChange && (
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-200 bg-slate-50 text-xs text-slate-600">
          <span>
            Page <strong className="text-slate-900">{page}</strong> of{' '}
            <strong className="text-slate-900">{totalPages}</strong>
            {typeof totalItems === 'number' ? ` (${totalItems} records)` : ''}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function DetailDrawer({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-slate-900/35" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-xl bg-white h-full shadow-xl border-l border-slate-200 flex flex-col">
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-[#0B1220]">{title}</h2>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5 font-mono">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-5">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-end gap-2">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'primary',
  busy = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'primary' | 'danger';
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="fixed inset-0 bg-slate-900/40" onClick={() => !busy && onCancel()} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-md bg-white border border-slate-200 rounded-lg shadow-xl p-5">
        <h2 className="text-base font-semibold text-[#0B1220]">{title}</h2>
        <p className="text-sm text-slate-600 mt-2">{description}</p>
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-3.5 py-2 text-sm font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`px-3.5 py-2 text-sm font-medium rounded-md text-white disabled:opacity-50 ${
              tone === 'danger'
                ? 'bg-red-700 hover:bg-red-800'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {busy ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 bg-red-50 border border-red-200 text-red-900 rounded-lg px-4 py-3 text-sm mb-4"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
        <span>{message}</span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-medium underline hover:no-underline text-red-800"
          >
            Retry
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="text-red-700 hover:text-red-900"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
        <Inbox className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-[#0B1220]">{title}</h3>
      <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-9 bg-slate-100 rounded animate-pulse" />
      ))}
    </div>
  );
}

export interface TimelineEvent {
  id: string;
  title: string;
  detail: string;
  timestamp?: string | null;
  status?: string;
}

export function ActivityTimeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-slate-500">No timestamped activity recorded.</p>;
  }
  return (
    <ol className="space-y-3 border-l-2 border-slate-200 ml-2 pl-4">
      {events.map((ev) => (
        <li key={ev.id} className="relative">
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full bg-blue-600 border-2 border-white absolute -left-[21px] top-1.5"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium text-[#0B1220]">{ev.title}</span>
            {ev.timestamp ? (
              <span className="text-xs text-slate-500 font-mono">{ev.timestamp}</span>
            ) : (
              <span className="text-xs text-slate-400">Timestamp unavailable</span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-0.5">{ev.detail}</p>
        </li>
      ))}
    </ol>
  );
}
