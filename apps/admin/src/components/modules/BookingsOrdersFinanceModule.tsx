'use client';

import React, { useMemo, useState } from 'react';
import { CreditCard, ExternalLink, Info } from 'lucide-react';
import { WEB_BASE } from '@/lib/api';
import {
  BookingRecord,
  CrmOverview,
  InvoiceRecord,
  OrderRecord,
  QuotationRecord,
  formatGBP,
  formatShortDate,
} from '@/lib/types';
import {
  ConfirmDialog,
  DetailDrawer,
  EmptyState,
  ErrorBanner,
  MetricCard,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  TableContainer,
} from '@/components/ui/AdminUI';

const PAGE_SIZE = 10;

export function BookingsModule({ crm }: { crm: CrmOverview }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<BookingRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.bookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.id.toLowerCase().includes(q) ||
        (b.quoteId || '').toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        (b.vehicleReg || '').toLowerCase().includes(q)
      );
    });
  }, [crm.bookings, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="Bookings"
        subtitle="Manage scheduled installation bookings and self-install orders."
        breadcrumbs={['Sales & Customers', 'Bookings']}
      />
      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search booking ID, quote ID, customer, or vehicle reg..."
        filters={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'CONFIRMED', 'PENDING_PAYMENT', 'COMPLETE'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        }
      />
      {paged.length === 0 ? (
        <EmptyState title="No bookings found" description="No bookings match the current search or status filter." />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Booking ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Vehicle Reg</th>
                <th className="py-3 px-4">Slot</th>
                <th className="py-3 px-4">Quote Ref</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{b.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{b.customerName}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{b.vehicleReg || '—'}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {b.slotDate} {b.slotTime}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{b.quoteId || '—'}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(b)}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      <DetailDrawer
        open={Boolean(selected)}
        title={selected ? `Booking ${selected.id}` : ''}
        subtitle={selected?.customerName}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <dl className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Customer</dt>
              <dd className="font-medium text-[#0B1220] mt-0.5">{selected.customerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Email</dt>
              <dd className="text-slate-800 break-all mt-0.5">{selected.customerEmail || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Vehicle Reg</dt>
              <dd className="font-mono text-slate-900 mt-0.5">{selected.vehicleReg || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Appointment</dt>
              <dd className="text-slate-900 mt-0.5">
                {selected.slotDate} {selected.slotTime}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Quote ID</dt>
              <dd className="font-mono text-slate-800 mt-0.5">{selected.quoteId || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status</dt>
              <dd className="mt-0.5">
                <StatusBadge status={selected.status} />
              </dd>
            </div>
          </dl>
        )}
      </DetailDrawer>
    </div>
  );
}

export function OrdersModule({ crm }: { crm: CrmOverview }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<OrderRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.orders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.productName.toLowerCase().includes(q)
      );
    });
  }, [crm.orders, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title="Orders"
        subtitle="Track customer orders, payment methods, and fulfilment status."
        breadcrumbs={['Sales & Customers', 'Orders']}
      />
      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search order ID, customer, or product..."
        filters={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'PENDING_PAYMENT', 'PAID'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        }
      />

      {paged.length === 0 ? (
        <EmptyState title="No orders found" description="No orders match the current filter." />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{o.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{o.customerName}</td>
                  <td className="py-3 px-4 text-slate-800">{o.productName}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{o.paymentMethod || '—'}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatGBP(o.total)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(o)}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      <DetailDrawer
        open={Boolean(selected)}
        title={selected ? `Order ${selected.id}` : ''}
        subtitle={selected?.customerName}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <dl className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Customer</dt>
              <dd className="font-medium text-[#0B1220] mt-0.5">{selected.customerName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Channel</dt>
              <dd className="text-slate-800 mt-0.5">{selected.channel || '—'}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs text-slate-500">Product</dt>
              <dd className="font-medium text-[#0B1220] mt-0.5">{selected.productName}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Total (GBP)</dt>
              <dd className="font-semibold text-[#0B1220] mt-0.5">{formatGBP(selected.total)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status</dt>
              <dd className="mt-0.5">
                <StatusBadge status={selected.status} />
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Method</dt>
              <dd className="text-slate-800 mt-0.5">{selected.paymentMethod || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Created</dt>
              <dd className="text-slate-800 mt-0.5">{formatShortDate(selected.createdAt)}</dd>
            </div>
          </dl>
        )}
      </DetailDrawer>
    </div>
  );
}

export function PaymentsModule({
  crm,
  onConfirmPayment,
}: {
  crm: CrmOverview;
  onConfirmPayment: (quoteId: string) => Promise<void>;
}) {
  const [confirmQuote, setConfirmQuote] = useState<QuotationRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const payableQuotes = useMemo(
    () => crm.quotations.filter((q) => q.status !== 'PAID' && Number(q.total) > 0),
    [crm.quotations],
  );

  const summary = useMemo(() => {
    const quoted = crm.quotations.reduce((s, q) => s + Number(q.total || 0), 0);
    const paidInv = crm.invoices.filter((i) => i.status === 'PAID').reduce((s, i) => s + Number(i.total || 0), 0);
    const unpaidInv = crm.invoices.filter((i) => i.status !== 'PAID').reduce((s, i) => s + Number(i.total || 0), 0);
    return { quoted, paidInv, unpaidInv };
  }, [crm.quotations, crm.invoices]);

  const handleConfirm = async () => {
    if (!confirmQuote) return;
    setErrorMsg('');
    setSuccessMsg('');
    setBusyId(confirmQuote.id);
    try {
      await onConfirmPayment(confirmQuote.id);
      setSuccessMsg(`Payment confirmed for quotation ${confirmQuote.id} (${formatGBP(confirmQuote.total)}).`);
      setConfirmQuote(null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment confirmation failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Financial Overview &amp; Payments"
        subtitle="Server-authoritative manual payment confirmation (Stripe live checkout pending DEC-05)."
        breadcrumbs={['Finance', 'Payments']}
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}
      {successMsg && (
        <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricCard label="Quoted Total (All)" value={formatGBP(summary.quoted)} subtext="Includes READY, SENT & PAID quotes" />
        <MetricCard label="Verified Paid Invoices" value={formatGBP(summary.paidInv)} tone="success" subtext="Confirmed GBP payments" />
        <MetricCard label="Unpaid Issued Invoices" value={formatGBP(summary.unpaidInv)} tone="warning" subtext="Outstanding balance" />
      </div>

      <div className="mb-4 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-950">
        <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
        <span>
          Manual payment confirmation uses server-authoritative quotation totals in GBP and generates/updates an idempotent invoice.
          Note: <code className="font-mono">crm:write</code> currently governs confirmation; a dedicated financial permission is documented for future separation.
        </span>
      </div>

      {payableQuotes.length === 0 ? (
        <EmptyState
          title="No pending quotation payments"
          description="All payable quotations have been marked PAID."
        />
      ) : (
        <TableContainer>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Quote ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Total (GBP)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payableQuotes.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{q.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{q.customerName}</td>
                  <td className="py-3 px-4 text-slate-800">{q.productName}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatGBP(q.total)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      disabled={busyId === q.id}
                      onClick={() => setConfirmQuote(q)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Confirm Payment
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={Boolean(confirmQuote)}
        title="Confirm Staff-Verified Payment"
        description={
          confirmQuote
            ? `Confirm receipt of ${formatGBP(confirmQuote.total)} GBP for quotation ${confirmQuote.id} (${confirmQuote.customerName})? This updates the quotation, order, and invoice to PAID.`
            : ''
        }
        confirmLabel="Confirm Payment"
        busy={Boolean(busyId)}
        onCancel={() => setConfirmQuote(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

export function InvoicesModule({ crm }: { crm: CrmOverview }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selected, setSelected] = useState<InvoiceRecord | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.invoices.filter((inv) => {
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.id.toLowerCase().includes(q) ||
        inv.customerName.toLowerCase().includes(q) ||
        inv.productName.toLowerCase().includes(q) ||
        (inv.quoteId || '').toLowerCase().includes(q)
      );
    });
  }, [crm.invoices, search, statusFilter]);

  return (
    <div>
      <PageHeader
        title="Invoices"
        subtitle="Authoritative VAT invoices with preserved historical amounts."
        breadcrumbs={['Finance', 'Invoices']}
      />
      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search invoice ID, customer, product, or quote ID..."
        filters={
          <div className="flex flex-wrap gap-1.5">
            {['ALL', 'PAID', 'ISSUED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                  statusFilter === st
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState title="No invoices found" description="No invoices match your search or status filter." />
      ) : (
        <TableContainer>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Invoice ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Links</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Issued</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{inv.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{inv.customerName}</td>
                  <td className="py-3 px-4 text-slate-800">{inv.productName}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500">
                    {inv.quoteId || inv.bookingId || 'Unlinked (DEF-H10)'}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatGBP(inv.total)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{formatShortDate(inv.issuedAt)}</td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelected(inv)}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      <DetailDrawer
        open={Boolean(selected)}
        title={selected ? `Invoice ${selected.id}` : ''}
        subtitle={selected?.customerName}
        onClose={() => setSelected(null)}
        footer={
          selected ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
              >
                Print Invoice
              </button>
              <a
                href={`${WEB_BASE}/invoice/${selected.id}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="w-4 h-4" />
                Open Web View
              </a>
            </div>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <StatusBadge status={selected.status} />
              <div className="text-xs text-slate-500">
                Issued: <span className="font-medium text-slate-700">{formatShortDate(selected.issuedAt)}</span>
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <dt className="text-xs text-slate-500">Customer</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selected.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="text-slate-800 break-all mt-0.5">{selected.customerEmail || '—'}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Product / Service</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selected.productName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Booking Ref</dt>
                <dd className="font-mono text-xs text-slate-700 mt-0.5">{selected.bookingId || 'None'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Quote Ref</dt>
                <dd className="font-mono text-xs text-slate-700 mt-0.5">{selected.quoteId || 'None'}</dd>
              </div>
            </dl>

            <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                VAT Summary (20% UK VAT Included)
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal (ex VAT)</span>
                <span className="font-mono tabular-nums">{formatGBP(Number(selected.total) / 1.2)}</span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>VAT (20%)</span>
                <span className="font-mono tabular-nums">
                  {formatGBP(Number(selected.total) - Number(selected.total) / 1.2)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-base font-semibold text-[#0B1220]">
                <span>Total (GBP)</span>
                <span className="font-mono tabular-nums">{formatGBP(selected.total)}</span>
              </div>
            </div>
            {!selected.bookingId && !selected.quoteId && (
              <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  This installation-generated invoice has no <code className="font-mono">booking_id</code> or{' '}
                  <code className="font-mono">quote_id</code> link (DEF-H10 / DEC-15). Customer token access remains restricted.
                </span>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

export function NotificationsModule({ crm }: { crm: CrmOverview }) {
  return (
    <div>
      <PageHeader
        title="Notification Logs"
        subtitle="Local communication audit trail (LOGGED_ONLY — external email/SMS delivery pending DEC-07)."
        breadcrumbs={['Customer Experience', 'Notifications']}
      />
      {crm.emailLogs.length === 0 ? (
        <EmptyState title="No notification logs" description="No notifications have been recorded yet." />
      ) : (
        <TableContainer>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Event Type</th>
                <th className="py-3 px-4">Recipient</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Delivery State</th>
                <th className="py-3 px-4">Recorded At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {crm.emailLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{log.id}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-800">{log.eventType}</td>
                  <td className="py-3 px-4 text-slate-700">{log.recipientEmail}</td>
                  <td className="py-3 px-4 text-slate-900">{log.subject}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status="LOGGED_ONLY" label="LOGGED_ONLY" />
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{formatShortDate(log.sentAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}
    </div>
  );
}

export function FeedbackModule({ crm }: { crm: CrmOverview }) {
  return (
    <div>
      <PageHeader
        title="Customer Feedback Overview"
        subtitle="Unbiased display of all submitted customer ratings (1–5) and comments."
        breadcrumbs={['Customer Experience', 'Feedback']}
      />
      {crm.feedback.length === 0 ? (
        <EmptyState title="No feedback recorded" description="Customer feedback submissions will appear here." />
      ) : (
        <TableContainer>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Booking Ref</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Comment</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {crm.feedback.map((fb) => (
                <tr key={fb.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{fb.customerName}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{fb.bookingId || '—'}</td>
                  <td className="py-3 px-4 font-semibold text-[#0B1220] tabular-nums">{fb.rating} / 5</td>
                  <td className="py-3 px-4 text-slate-700 max-w-md">{fb.comment || '—'}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{fb.socialChannel || '—'}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">{formatShortDate(fb.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}
    </div>
  );
}
