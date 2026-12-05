'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import {
  AdminSection,
  CrmOverview,
  formatGBP,
  formatShortDate,
} from '@/lib/types';
import { Product } from '@/lib/api';
import {
  MetricCard,
  PageHeader,
  StatusBadge,
} from '@/components/ui/AdminUI';

type DatePreset = 'ALL' | 'TODAY' | '7D' | '30D' | 'CUSTOM';

function inDateRange(dateStr: string | undefined | null, preset: DatePreset, customStart: string, customEnd: string): boolean {
  if (preset === 'ALL') return true;
  if (!dateStr) return false;
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return false;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (preset === 'TODAY') {
    return dt >= startOfToday;
  }
  if (preset === '7D') {
    const cutoff = new Date(startOfToday);
    cutoff.setDate(cutoff.getDate() - 6);
    return dt >= cutoff;
  }
  if (preset === '30D') {
    const cutoff = new Date(startOfToday);
    cutoff.setDate(cutoff.getDate() - 29);
    return dt >= cutoff;
  }
  if (preset === 'CUSTOM') {
    if (customStart) {
      const s = new Date(customStart);
      if (!Number.isNaN(s.getTime()) && dt < s) return false;
    }
    if (customEnd) {
      const e = new Date(customEnd);
      e.setHours(23, 59, 59, 999);
      if (!Number.isNaN(e.getTime()) && dt > e) return false;
    }
    return true;
  }
  return true;
}

export function DashboardModule({
  crm,
  products,
  lastUpdated,
  refreshing,
  onRefresh,
  onNavigate,
}: {
  crm: CrmOverview;
  products: Product[];
  lastUpdated: string | null;
  refreshing: boolean;
  onRefresh: () => void;
  onNavigate: (section: AdminSection, statusFilter?: string) => void;
}) {
  const [datePreset, setDatePreset] = useState<DatePreset>('ALL');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const filtered = useMemo(() => {
    const enquiries = crm.enquiries.filter((e) => inDateRange(e.createdAt, datePreset, customStart, customEnd));
    const orders = crm.orders.filter((o) => inDateRange(o.createdAt, datePreset, customStart, customEnd));
    const invoices = crm.invoices.filter((inv) => inDateRange(inv.issuedAt, datePreset, customStart, customEnd));
    const bookings = crm.bookings.filter((b) => inDateRange(b.slotDate, datePreset, customStart, customEnd));
    const followUps = crm.followUps.filter((f) => inDateRange(f.dueAt, datePreset, customStart, customEnd));
    const feedback = crm.feedback.filter((fb) => inDateRange(fb.createdAt, datePreset, customStart, customEnd));

    return { enquiries, orders, invoices, bookings, followUps, feedback };
  }, [crm, datePreset, customStart, customEnd]);

  const financial = useMemo(() => {
    const quotedTotal = crm.quotations.reduce((sum, q) => sum + Number(q.total || 0), 0);
    const paidOrdersTotal = filtered.orders
      .filter((o) => o.status === 'PAID')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const pendingOrdersTotal = filtered.orders
      .filter((o) => o.status === 'PENDING_PAYMENT')
      .reduce((sum, o) => sum + Number(o.total || 0), 0);
    const invoicedTotal = filtered.invoices.reduce((sum, i) => sum + Number(i.total || 0), 0);
    const paidInvoicesTotal = filtered.invoices
      .filter((i) => i.status === 'PAID')
      .reduce((sum, i) => sum + Number(i.total || 0), 0);
    const issuedUnpaidTotal = filtered.invoices
      .filter((i) => i.status !== 'PAID')
      .reduce((sum, i) => sum + Number(i.total || 0), 0);

    return {
      quotedTotal,
      paidOrdersTotal,
      pendingOrdersTotal,
      invoicedTotal,
      paidInvoicesTotal,
      issuedUnpaidTotal,
    };
  }, [crm.quotations, filtered.orders, filtered.invoices]);

  const enquiryStatusCounts = useMemo(() => {
    const counts: Record<string, number> = { NEW: 0, ACCEPTED: 0, OTHER: 0 };
    for (const e of filtered.enquiries) {
      if (e.status === 'NEW') counts.NEW += 1;
      else if (e.status === 'ACCEPTED') counts.ACCEPTED += 1;
      else counts.OTHER += 1;
    }
    return counts;
  }, [filtered.enquiries]);

  const quoteStatusCounts = useMemo(() => {
    const counts: Record<string, number> = { READY: 0, SENT: 0, PAID: 0 };
    for (const q of crm.quotations) {
      if (q.status === 'READY') counts.READY += 1;
      else if (q.status === 'SENT') counts.SENT += 1;
      else if (q.status === 'PAID') counts.PAID += 1;
    }
    return counts;
  }, [crm.quotations]);

  const bookingStatusCounts = useMemo(() => {
    const counts: Record<string, number> = { CONFIRMED: 0, PENDING_PAYMENT: 0, COMPLETE: 0 };
    for (const b of filtered.bookings) {
      if (b.status === 'CONFIRMED') counts.CONFIRMED += 1;
      else if (b.status === 'PENDING_PAYMENT') counts.PENDING_PAYMENT += 1;
      else if (b.status === 'COMPLETE') counts.COMPLETE += 1;
    }
    return counts;
  }, [filtered.bookings]);

  const pendingFollowUps = useMemo(
    () => crm.followUps.filter((f) => f.status !== 'DONE' && f.status !== 'COMPLETE'),
    [crm.followUps],
  );

  const upcomingInstallations = useMemo(
    () => crm.installations.filter((j) => j.status !== 'COMPLETE' && j.status !== 'CANCELLED'),
    [crm.installations],
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => (p.availableQty ?? p.qtyOnHand ?? 0) <= (p.reorderPoint ?? 3)).length,
    [products],
  );

  const maxEnquiryBar = Math.max(1, enquiryStatusCounts.NEW, enquiryStatusCounts.ACCEPTED, enquiryStatusCounts.OTHER);
  const maxQuoteBar = Math.max(1, quoteStatusCounts.READY, quoteStatusCounts.SENT, quoteStatusCounts.PAID);

  return (
    <div>
      <PageHeader
        title="Business Operations Dashboard"
        subtitle="Live authorized overview across enquiries, quotations, bookings, verified payments, and installations."
        breadcrumbs={['Overview', 'Dashboard']}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {lastUpdated && (
              <span className="text-xs text-slate-500 font-mono">Last updated {lastUpdated}</span>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        }
      />

      {/* Date Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 mr-1">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            Period:
          </span>
          {(
            [
              { id: 'ALL', label: 'All Time' },
              { id: 'TODAY', label: 'Today' },
              { id: '7D', label: 'Last 7 Days' },
              { id: '30D', label: 'Last 30 Days' },
              { id: 'CUSTOM', label: 'Custom Range' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDatePreset(p.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                datePreset === p.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {datePreset === 'CUSTOM' && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1 text-slate-600">
              From
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
              />
            </label>
            <label className="flex items-center gap-1 text-slate-600">
              To
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-2 py-1 border border-slate-300 rounded bg-white text-slate-900"
              />
            </label>
          </div>
        )}
      </div>

      {/* Primary Operational Metrics */}
      <section aria-label="Operational metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Enquiries"
          value={filtered.enquiries.length}
          subtext={`${enquiryStatusCounts.NEW} new awaiting review`}
          tone="primary"
          onClick={() => onNavigate('enquiries', 'NEW')}
        />
        <MetricCard
          label="Open Quotations"
          value={quoteStatusCounts.READY + quoteStatusCounts.SENT}
          subtext={`${quoteStatusCounts.READY} ready • ${quoteStatusCounts.SENT} sent`}
          tone="neutral"
          onClick={() => onNavigate('quotations', 'READY')}
        />
        <MetricCard
          label="Active Bookings"
          value={filtered.bookings.length}
          subtext={`${bookingStatusCounts.PENDING_PAYMENT} awaiting payment`}
          tone="neutral"
          onClick={() => onNavigate('bookings')}
        />
        <MetricCard
          label="Pending Follow-ups"
          value={pendingFollowUps.length}
          subtext="Open customer follow-up tasks"
          tone={pendingFollowUps.length > 0 ? 'warning' : 'success'}
          onClick={() => onNavigate('follow-ups', 'PENDING')}
        />
        <MetricCard
          label="Upcoming Installations"
          value={upcomingInstallations.length}
          subtext={`${crm.installations.filter((j) => j.status === 'COMPLETE').length} completed total`}
          tone="neutral"
          onClick={() => onNavigate('installations')}
        />
        <MetricCard
          label="Customers"
          value={crm.customers.length}
          subtext="Total directory records"
          tone="neutral"
          onClick={() => onNavigate('customers')}
        />
        <MetricCard
          label="Catalogue & Stock"
          value={products.length}
          subtext={`${lowStockCount} at or below reorder point`}
          tone={lowStockCount > 0 ? 'warning' : 'success'}
          onClick={() => onNavigate('inventory')}
        />
        <MetricCard
          label="Fleet Units Online"
          value={crm.kpis.fleetTrucksOnline}
          subtext="Live telemetry console"
          tone="neutral"
          onClick={() => onNavigate('fleet')}
        />
      </section>

      {/* Financial Distinction Section */}
      <section aria-label="Financial overview" className="bg-white border border-slate-200 rounded-lg p-5 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1220]">Financial Breakdown</h2>
            <p className="text-xs text-slate-500">
              Quoted and unpaid amounts are reported separately from verified received payments.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('payments')}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
          >
            Open Financial Overview <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-medium uppercase text-slate-500">Quoted Value (All)</div>
            <div className="text-lg font-semibold text-[#0B1220] mt-1 tabular-nums">{formatGBP(financial.quotedTotal)}</div>
          </div>
          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-medium uppercase text-slate-500">Confirmed Orders (Paid)</div>
            <div className="text-lg font-semibold text-[#0B1220] mt-1 tabular-nums">{formatGBP(financial.paidOrdersTotal)}</div>
          </div>
          <div className="p-3.5 rounded-md bg-slate-50 border border-slate-200">
            <div className="text-[11px] font-medium uppercase text-slate-500">Invoiced Total</div>
            <div className="text-lg font-semibold text-[#0B1220] mt-1 tabular-nums">{formatGBP(financial.invoicedTotal)}</div>
          </div>
          <div className="p-3.5 rounded-md bg-emerald-50/70 border border-emerald-200">
            <div className="text-[11px] font-medium uppercase text-emerald-800">Verified Paid Invoices</div>
            <div className="text-lg font-semibold text-emerald-900 mt-1 tabular-nums">{formatGBP(financial.paidInvoicesTotal)}</div>
          </div>
          <div className="p-3.5 rounded-md bg-amber-50/70 border border-amber-200">
            <div className="text-[11px] font-medium uppercase text-amber-900">Outstanding Unpaid</div>
            <div className="text-lg font-semibold text-amber-950 mt-1 tabular-nums">
              {formatGBP(financial.pendingOrdersTotal + financial.issuedUnpaidTotal)}
            </div>
          </div>
        </div>
      </section>

      {/* Independent Status Distributions (No fabricated conversion funnels per DEF-H10) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[#0B1220]">Enquiry Status Distribution</h2>
            <button
              type="button"
              onClick={() => onNavigate('enquiries')}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              View Enquiries
            </button>
          </div>
          <div className="space-y-3 text-sm">
            {[
              { label: 'New', count: enquiryStatusCounts.NEW, color: 'bg-blue-600' },
              { label: 'Accepted', count: enquiryStatusCounts.ACCEPTED, color: 'bg-emerald-600' },
              { label: 'Other', count: enquiryStatusCounts.OTHER, color: 'bg-slate-400' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-mono text-slate-600">{row.count}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={row.count} aria-valuemax={maxEnquiryBar}>
                  <div
                    className={`h-full ${row.color} rounded-full`}
                    style={{ width: `${Math.round((row.count / maxEnquiryBar) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[#0B1220]">Quotation Status Distribution</h2>
            <button
              type="button"
              onClick={() => onNavigate('quotations')}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              View Quotations
            </button>
          </div>
          <div className="space-y-3 text-sm">
            {[
              { label: 'Ready', count: quoteStatusCounts.READY, color: 'bg-indigo-600' },
              { label: 'Sent', count: quoteStatusCounts.SENT, color: 'bg-blue-600' },
              { label: 'Paid', count: quoteStatusCounts.PAID, color: 'bg-emerald-600' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{row.label}</span>
                  <span className="font-mono text-slate-600">{row.count}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-valuenow={row.count} aria-valuemax={maxQuoteBar}>
                  <div
                    className={`h-full ${row.color} rounded-full`}
                    style={{ width: `${Math.round((row.count / maxQuoteBar) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Upcoming Installations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[#0B1220]">Recent Orders</h2>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              All Orders
            </button>
          </div>
          {filtered.orders.length === 0 ? (
            <p className="text-sm text-slate-500">No orders in the selected period.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.orders.slice(0, 5).map((o) => (
                <li key={o.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0B1220] truncate">{o.customerName}</div>
                    <div className="text-xs text-slate-500 truncate">
                      <span className="font-mono">{o.id}</span> • {o.productName}
                    </div>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-2.5">
                    <span className="text-sm font-semibold text-[#0B1220] tabular-nums">{formatGBP(o.total)}</span>
                    <StatusBadge status={o.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-[#0B1220]">Pending Follow-ups &amp; Activity</h2>
            <button
              type="button"
              onClick={() => onNavigate('follow-ups')}
              className="text-xs font-medium text-blue-600 hover:underline"
            >
              Manage Follow-ups
            </button>
          </div>
          {pendingFollowUps.length === 0 ? (
            <p className="text-sm text-slate-500">No pending follow-ups.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {pendingFollowUps.slice(0, 5).map((f) => (
                <li key={f.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#0B1220] truncate">{f.customerName}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {f.step} • Due {formatShortDate(f.dueAt)}
                    </div>
                  </div>
                  <StatusBadge status={f.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
