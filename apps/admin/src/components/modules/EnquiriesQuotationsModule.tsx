'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import {
  CrmOverview,
  EnquiryRecord,
  QuotationRecord,
  formatGBP,
  formatShortDate,
} from '@/lib/types';
import {
  ConfirmDialog,
  DetailDrawer,
  EmptyState,
  ErrorBanner,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  TableContainer,
} from '@/components/ui/AdminUI';

const PAGE_SIZE = 10;

export function EnquiriesModule({
  crm,
  initialStatusFilter = 'ALL',
  onAcceptLead,
}: {
  crm: CrmOverview;
  initialStatusFilter?: string;
  onAcceptLead: (enquiryId: string) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<EnquiryRecord | null>(null);
  const [confirmAcceptId, setConfirmAcceptId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.enquiries.filter((e) => {
      if (statusFilter === 'OUT_OF_STOCK' && !e.isOutOfStockRequest) return false;
      if (statusFilter !== 'ALL' && statusFilter !== 'OUT_OF_STOCK' && e.status !== statusFilter) return false;
      if (!q) return true;
      return (
        e.id.toLowerCase().includes(q) ||
        e.customerName.toLowerCase().includes(q) ||
        (e.vehicleReg || '').toLowerCase().includes(q) ||
        (e.productName || '').toLowerCase().includes(q) ||
        (e.channel || '').toLowerCase().includes(q)
      );
    });
  }, [crm.enquiries, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleConfirmAccept = async () => {
    if (!confirmAcceptId) return;
    setActionError('');
    setActionSuccess('');
    setBusyId(confirmAcceptId);
    try {
      await onAcceptLead(confirmAcceptId);
      setActionSuccess(`Enquiry ${confirmAcceptId} accepted.`);
      if (selected?.id === confirmAcceptId) {
        setSelected({ ...selected, status: 'ACCEPTED' });
      }
      setConfirmAcceptId(null);
    } catch (err: any) {
      setActionError(err?.message || 'Failed to accept enquiry.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Enquiries & Lead Inbox"
        subtitle="Review incoming customer enquiries across web, phone, and messaging channels."
        breadcrumbs={['Sales & Customers', 'Enquiries']}
      />

      {actionError && <ErrorBanner message={actionError} onDismiss={() => setActionError('')} />}
      {actionSuccess && (
        <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {actionSuccess}
        </div>
      )}

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search enquiry ID, customer, reg, or product..."
        filters={
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'NEW', 'ACCEPTED', 'OUT_OF_STOCK'].map((st) => (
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
        <EmptyState
          title="No matching enquiries"
          description="Try adjusting your search query or status filter."
        />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Vehicle / Product</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{e.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{e.customerName}</td>
                  <td className="py-3 px-4">
                    <div className="text-slate-900">{e.productName}</div>
                    <div className="text-xs font-mono text-slate-500">{e.vehicleReg || 'No reg'}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{e.channel}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1">
                      <StatusBadge status={e.status} />
                      {e.isOutOfStockRequest && <StatusBadge status="ISSUED" label="OOS Request" />}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{formatShortDate(e.createdAt)}</td>
                  <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelected(e)}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Details
                    </button>
                    {e.status !== 'ACCEPTED' && (
                      <button
                        type="button"
                        disabled={busyId === e.id}
                        onClick={() => setConfirmAcceptId(e.id)}
                        className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 disabled:opacity-50"
                      >
                        Accept Lead
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      <DetailDrawer
        open={Boolean(selected)}
        title={selected ? `Enquiry: ${selected.customerName}` : ''}
        subtitle={selected?.id}
        onClose={() => setSelected(null)}
        footer={
          selected && selected.status !== 'ACCEPTED' ? (
            <button
              type="button"
              disabled={busyId === selected.id}
              onClick={() => setConfirmAcceptId(selected.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              Accept Lead
            </button>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <StatusBadge status={selected.status} />
                {selected.isOutOfStockRequest && <StatusBadge status="ISSUED" label="Out-of-Stock Request" />}
              </div>
              <span className="text-xs text-slate-500">
                Received: <span className="font-medium text-slate-700">{formatShortDate(selected.createdAt)}</span>
              </span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <dt className="text-xs text-slate-500">Customer</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selected.customerName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Customer ID</dt>
                <dd className="font-mono text-xs text-slate-700 mt-0.5 break-all">
                  {selected.customerId || 'Unlinked'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="text-slate-800 mt-0.5">{selected.phone || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="text-slate-800 mt-0.5 break-all">{selected.email || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Vehicle Reg</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{selected.vehicleReg || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Channel</dt>
                <dd className="text-slate-800 mt-0.5">{selected.channel}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-slate-500">Selected Product</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selected.productName}</dd>
              </div>
            </dl>
          </div>
        )}
      </DetailDrawer>

      <ConfirmDialog
        open={Boolean(confirmAcceptId)}
        title="Accept Lead"
        description={`Confirm accepting enquiry ${confirmAcceptId}? This updates the enquiry status to ACCEPTED and logs an audit entry.`}
        confirmLabel="Accept Lead"
        busy={Boolean(busyId)}
        onCancel={() => setConfirmAcceptId(null)}
        onConfirm={handleConfirmAccept}
      />
    </div>
  );
}

export function QuotationsModule({
  crm,
  initialStatusFilter = 'ALL',
  onAcceptReply,
}: {
  crm: CrmOverview;
  initialStatusFilter?: string;
  onAcceptReply: (quoteId: string, replyText: string) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<QuotationRecord | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.quotations.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        (item.vehicleReg || '').toLowerCase().includes(q) ||
        (item.productName || '').toLowerCase().includes(q)
      );
    });
  }, [crm.quotations, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const selectedThread = useMemo(
    () => (selected ? crm.inboxThreads.find((t) => t.quoteId === selected.id) : undefined),
    [crm.inboxThreads, selected],
  );

  const handleSendReply = async () => {
    if (!selected) return;
    setActionError('');
    setActionSuccess('');
    setBusyId(selected.id);
    try {
      await onAcceptReply(selected.id, replyDraft);
      setActionSuccess(`Quotation ${selected.id} marked SENT and reply recorded locally (LOGGED_ONLY).`);
      setReplyDraft('');
    } catch (err: any) {
      setActionError(err?.message || 'Failed to record quotation reply.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Quotations"
        subtitle="Manage authoritative server-priced quotations and origin channel replies."
        breadcrumbs={['Sales & Customers', 'Quotations']}
      />

      {actionError && <ErrorBanner message={actionError} onDismiss={() => setActionError('')} />}
      {actionSuccess && (
        <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {actionSuccess}
        </div>
      )}

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search quote ID, customer, reg, or product..."
        filters={
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'READY', 'SENT', 'PAID'].map((st) => (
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
                {st}
              </button>
            ))}
          </div>
        }
      />

      {paged.length === 0 ? (
        <EmptyState
          title="No matching quotations"
          description="No quotations match the current search or status filter."
        />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Quote ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product &amp; Vehicle</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4 text-right">Total (inc VAT)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{q.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{q.customerName}</td>
                  <td className="py-3 px-4">
                    <div className="text-slate-900">{q.productName}</div>
                    <div className="text-xs font-mono text-slate-500">{q.vehicleReg || '—'}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{q.channel}</td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums text-[#0B1220]">
                    {formatGBP(q.total)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={q.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelected(q);
                        setReplyDraft('');
                      }}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Open Quote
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
        title={selected ? `Quotation ${selected.id}` : ''}
        subtitle={selected ? `${selected.customerName} • ${selected.channel}` : undefined}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} />
              <span className="text-xs text-slate-500">Contact: {selected.contactTarget}</span>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600">Product</span>
                <span className="font-medium text-[#0B1220]">{selected.productName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Vehicle Reg</span>
                <span className="font-mono text-slate-900">{selected.vehicleReg || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal (ex VAT)</span>
                <span className="tabular-nums">{formatGBP(selected.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">VAT</span>
                <span className="tabular-nums">{formatGBP(selected.vat)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 font-semibold text-[#0B1220]">
                <span>Total</span>
                <span className="tabular-nums">{formatGBP(selected.total)}</span>
              </div>
            </div>

            {selectedThread && selectedThread.messages.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Conversation Thread
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-3 bg-white">
                  {selectedThread.messages.map((m, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-md text-xs ${
                        m.from === 'STAFF'
                          ? 'bg-blue-50 text-blue-950 border border-blue-100'
                          : 'bg-slate-50 text-slate-800 border border-slate-200'
                      }`}
                    >
                      <div className="flex justify-between font-semibold mb-0.5">
                        <span>{m.from}</span>
                        {m.time && <span className="font-mono text-slate-500">{m.time}</span>}
                      </div>
                      <p>{m.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <label htmlFor="quote-reply-draft" className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Record Quotation Reply (LOGGED_ONLY — no external email/SMS sent)
              </label>
              <textarea
                id="quote-reply-draft"
                rows={3}
                value={replyDraft}
                onChange={(e) => setReplyDraft(e.target.value)}
                placeholder="Optional custom reply note (leave blank for standard approval message)..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
              <button
                type="button"
                disabled={busyId === selected.id}
                onClick={handleSendReply}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {busyId === selected.id ? 'Recording...' : 'Accept & Record Reply'}
              </button>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}
