'use client';

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import {
  CrmOverview,
  CustomerRecord,
  formatGBP,
  formatShortDate,
} from '@/lib/types';
import {
  ActivityTimeline,
  ConfirmDialog,
  DetailDrawer,
  EmptyState,
  ErrorBanner,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  TableContainer,
  TimelineEvent,
} from '@/components/ui/AdminUI';

const PAGE_SIZE = 10;

export function CustomersModule({ crm }: { crm: CrmOverview }) {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<CustomerRecord | null>(null);

  const sources = useMemo(() => {
    const set = new Set<string>();
    crm.customers.forEach((c) => {
      if (c.source) set.add(c.source);
    });
    return ['ALL', ...Array.from(set)];
  }, [crm.customers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.customers.filter((c) => {
      if (sourceFilter !== 'ALL' && c.source !== sourceFilter) return false;
      if (!q) return true;
      const vehMatch = (c.vehicles || []).some(
        (v) =>
          (v.reg || '').toLowerCase().includes(q) ||
          (v.make || '').toLowerCase().includes(q) ||
          (v.model || '').toLowerCase().includes(q),
      );
      return (
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        (c.postcode || '').toLowerCase().includes(q) ||
        vehMatch
      );
    });
  }, [crm.customers, search, sourceFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Strict ID-based associations only (never join by customer name alone per DEF-H10)
  const linkedEnquiries = useMemo(
    () => (selected ? crm.enquiries.filter((e) => e.customerId && e.customerId === selected.id) : []),
    [crm.enquiries, selected],
  );

  const linkedQuotations = useMemo(
    () => (selected ? crm.quotations.filter((q) => q.customerId && q.customerId === selected.id) : []),
    [crm.quotations, selected],
  );

  const timelineEvents = useMemo<TimelineEvent[]>(() => {
    if (!selected) return [];
    const events: TimelineEvent[] = [];
    for (const e of linkedEnquiries) {
      events.push({
        id: `enq-${e.id}`,
        title: `Enquiry Received (${e.channel})`,
        detail: `${e.productName} • Vehicle ${e.vehicleReg || '—'} • Status: ${e.status}`,
        timestamp: e.createdAt ? formatShortDate(e.createdAt) : null,
      });
    }
    for (const q of linkedQuotations) {
      events.push({
        id: `q-${q.id}`,
        title: `Quotation ${q.id} (${q.status})`,
        detail: `${q.productName} • ${formatGBP(q.total)} inc VAT`,
        timestamp: q.replySentAt ? formatShortDate(q.replySentAt) : null,
      });
    }
    return events;
  }, [selected, linkedEnquiries, linkedQuotations]);

  return (
    <div>
      <PageHeader
        title="Customer Directory &amp; CRM"
        subtitle="Authorized customer records with strict ID-based relationship linking."
        breadcrumbs={['Sales & Customers', 'Customers']}
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search customer ID, name, postcode, or vehicle reg..."
        filters={
          <div className="flex flex-wrap items-center gap-1.5">
            {sources.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setSourceFilter(src);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                  sourceFilter === src
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {src}
              </button>
            ))}
          </div>
        }
      />

      {paged.length === 0 ? (
        <EmptyState
          title="No matching customers"
          description="Try clearing your search filter or checking another acquisition source."
        />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Customer ID</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Postcode</th>
                <th className="py-3 px-4">Vehicles</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{c.id}</td>
                  <td className="py-3 px-4 font-medium text-[#0B1220]">{c.name}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{c.postcode || '—'}</td>
                  <td className="py-3 px-4 text-xs text-slate-600">
                    {c.vehicles && c.vehicles.length > 0
                      ? c.vehicles.map((v) => v.reg || `${v.make || ''} ${v.model || ''}`.trim()).join(', ')
                      : 'None recorded'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status="NEW" label={c.source || 'DIRECT'} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      View Profile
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
        title={selected ? selected.name : ''}
        subtitle={selected?.id}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-5 text-sm">
            <dl className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div>
                <dt className="text-xs text-slate-500">Email</dt>
                <dd className="text-slate-900 break-all mt-0.5">{selected.email || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Phone</dt>
                <dd className="text-slate-900 mt-0.5">{selected.phone || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Postcode</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{selected.postcode || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Source</dt>
                <dd className="text-slate-900 mt-0.5">{selected.source || '—'}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Registered Vehicles ({selected.vehicles?.length || 0})
              </h3>
              {selected.vehicles && selected.vehicles.length > 0 ? (
                <div className="space-y-2">
                  {selected.vehicles.map((v, idx) => (
                    <div key={idx} className="p-3 rounded-md border border-slate-200 bg-white flex justify-between">
                      <span className="font-medium text-[#0B1220]">
                        {v.make || 'Vehicle'} {v.model || ''} {v.year ? `(${v.year})` : ''}
                      </span>
                      <span className="font-mono text-xs text-slate-700">{v.reg || 'No reg'}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No vehicles recorded on customer profile.</p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Verified Linked Records (ID-Matched)
              </h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Linked Enquiries</div>
                  <div className="text-lg font-semibold text-[#0B1220]">{linkedEnquiries.length}</div>
                </div>
                <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                  <div className="text-xs text-slate-500">Linked Quotations</div>
                  <div className="text-lg font-semibold text-[#0B1220]">{linkedQuotations.length}</div>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50/70 p-3 text-xs text-blue-950">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <span>
                  Bookings, orders, invoices, and follow-ups without a stable <code className="font-mono">customer_id</code>{' '}
                  foreign key are not joined by name to prevent cross-customer misattribution (DEF-H10).
                </span>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Customer Activity Timeline
              </h3>
              <ActivityTimeline events={timelineEvents} />
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
}

export function FollowUpsModule({
  crm,
  initialStatusFilter = 'ALL',
  onMarkDone,
}: {
  crm: CrmOverview;
  initialStatusFilter?: string;
  onMarkDone: (id: string) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.followUps.filter((f) => {
      const isDone = f.status === 'DONE' || f.status === 'COMPLETE';
      if (statusFilter === 'PENDING' && isDone) return false;
      if (statusFilter === 'DONE' && !isDone) return false;
      if (!q) return true;
      return (
        f.id.toLowerCase().includes(q) ||
        f.customerName.toLowerCase().includes(q) ||
        (f.step || '').toLowerCase().includes(q) ||
        (f.note || '').toLowerCase().includes(q)
      );
    });
  }, [crm.followUps, search, statusFilter]);

  const handleConfirm = async () => {
    if (!confirmId) return;
    setErrorMsg('');
    setSuccessMsg('');
    setBusyId(confirmId);
    try {
      await onMarkDone(confirmId);
      setSuccessMsg(`Follow-up ${confirmId} marked DONE.`);
      setConfirmId(null);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to update follow-up.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Customer Follow-ups"
        subtitle="Track scheduled staff follow-ups and completion status."
        breadcrumbs={['Sales & Customers', 'Follow-ups']}
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}
      {successMsg && (
        <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {successMsg}
        </div>
      )}

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search customer, step, or note..."
        filters={
          <div className="flex flex-wrap items-center gap-1.5">
            {['ALL', 'PENDING', 'DONE'].map((st) => (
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
        <EmptyState title="No follow-ups found" description="No follow-up tasks match your current filters." />
      ) : (
        <TableContainer>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Step &amp; Note</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Due</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((f) => {
                const isDone = f.status === 'DONE' || f.status === 'COMPLETE';
                return (
                  <tr key={f.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-600">{f.id}</td>
                    <td className="py-3 px-4 font-medium text-[#0B1220]">{f.customerName}</td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900">{f.step}</div>
                      {f.note && <div className="text-xs text-slate-500">{f.note}</div>}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">{f.channel}</td>
                    <td className="py-3 px-4 text-xs font-mono text-slate-700">{formatShortDate(f.dueAt)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={f.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!isDone && (
                        <button
                          type="button"
                          disabled={busyId === f.id}
                          onClick={() => setConfirmId(f.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Done
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableContainer>
      )}

      <ConfirmDialog
        open={Boolean(confirmId)}
        title="Complete Follow-up"
        description={`Mark follow-up ${confirmId} as DONE?`}
        confirmLabel="Mark Done"
        busy={Boolean(busyId)}
        onCancel={() => setConfirmId(null)}
        onConfirm={handleConfirm}
      />
    </div>
  );
}
