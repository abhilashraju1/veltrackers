'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, List, UserCheck, Users } from 'lucide-react';
import { CrmOverview, InstallationJob } from '@/lib/types';
import {
  ActivityTimeline,
  ConfirmDialog,
  DetailDrawer,
  EmptyState,
  ErrorBanner,
  MetricCard,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  TableContainer,
  TimelineEvent,
} from '@/components/ui/AdminUI';
import { InstallationCalendar } from '@/components/installations/InstallationCalendar';
import { EngineerAllocationDialog } from '@/components/installations/EngineerAllocationDialog';

const PAGE_SIZE = 10;

export function InstallationsAdminModule({
  crm,
  onAllocateInstaller,
  onUpdateStatus,
  onFinishInstallation,
}: {
  crm: CrmOverview;
  onAllocateInstaller: (jobId: string, installer: string, slot?: string) => Promise<void>;
  onUpdateStatus: (jobId: string, status: string) => Promise<void>;
  onFinishInstallation: (jobId: string) => Promise<void>;
}) {
  const [view, setView] = useState<'DIRECTORY' | 'CALENDAR' | 'ENGINEERS'>('DIRECTORY');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [engineerFilter, setEngineerFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const [selectedJob, setSelectedJob] = useState<InstallationJob | null>(null);
  const [allocTarget, setAllocTarget] = useState<InstallationJob | null>(null);
  const [finishTarget, setFinishTarget] = useState<InstallationJob | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const metrics = useMemo(() => {
    const total = crm.installations.length;
    const unassigned = crm.installations.filter(
      (j) => (!j.installer || j.installer === 'Unassigned') && j.status !== 'CANCELLED',
    ).length;
    const active = crm.installations.filter(
      (j) => j.status === 'ASSIGNED' || j.status === 'IN_PROGRESS',
    ).length;
    const completed = crm.installations.filter((j) => j.status === 'COMPLETE').length;
    return { total, unassigned, active, completed };
  }, [crm.installations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return crm.installations.filter((j) => {
      if (statusFilter === 'UNASSIGNED' && j.installer && j.installer !== 'Unassigned') return false;
      if (statusFilter !== 'ALL' && statusFilter !== 'UNASSIGNED' && j.status !== statusFilter) return false;
      if (engineerFilter !== 'ALL' && (j.installer || 'Unassigned') !== engineerFilter) return false;
      if (!q) return true;
      return (
        j.id.toLowerCase().includes(q) ||
        j.customerName.toLowerCase().includes(q) ||
        (j.vehicleReg || '').toLowerCase().includes(q) ||
        (j.productName || '').toLowerCase().includes(q) ||
        (j.installer || '').toLowerCase().includes(q)
      );
    });
  }, [crm.installations, search, statusFilter, engineerFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const buildJobTimeline = (job: InstallationJob): TimelineEvent[] => {
    const events: TimelineEvent[] = [
      {
        id: 'created',
        title: 'Installation Job Created',
        detail: `${job.productName} • Vehicle ${job.vehicleReg}`,
        timestamp: null,
      },
    ];
    if (job.slot) {
      events.push({
        id: 'scheduled',
        title: 'Appointment Slot Recorded',
        detail: `${job.slot} • ${job.location || 'UK'}`,
        timestamp: job.slot,
      });
    }
    if (job.installer && job.installer !== 'Unassigned') {
      events.push({
        id: 'assigned',
        title: `Engineer Assigned: ${job.installer}`,
        detail: `Current status: ${job.status}`,
        timestamp: null,
      });
    }
    if (job.status === 'COMPLETE') {
      events.push({
        id: 'complete',
        title: 'Installation Completed',
        detail: 'Completed by authorized staff/installer',
        timestamp: null,
      });
    }
    return events;
  };

  return (
    <div>
      <PageHeader
        title="Installations &amp; Engineer Scheduling"
        subtitle="Manage installation appointments, engineer allocation, and job completion."
        breadcrumbs={['Operations', 'Installations']}
        actions={
          <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('DIRECTORY')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                view === 'DIRECTORY' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <List className="w-3.5 h-3.5" /> Directory
            </button>
            <button
              type="button"
              onClick={() => setView('CALENDAR')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                view === 'CALENDAR' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Calendar
            </button>
            <button
              type="button"
              onClick={() => setView('ENGINEERS')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                view === 'ENGINEERS' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Users className="w-3.5 h-3.5" /> Engineers ({crm.installers.length})
            </button>
          </div>
        }
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}
      {successMsg && (
        <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {successMsg}
        </div>
      )}

      <section aria-label="Installation metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Total Installations"
          value={metrics.total}
          subtext="All recorded jobs"
          tone="primary"
          onClick={() => {
            setStatusFilter('ALL');
            setView('DIRECTORY');
          }}
        />
        <MetricCard
          label="Unassigned Jobs"
          value={metrics.unassigned}
          subtext="Awaiting engineer allocation"
          tone={metrics.unassigned > 0 ? 'warning' : 'success'}
          onClick={() => {
            setStatusFilter('UNASSIGNED');
            setView('DIRECTORY');
          }}
        />
        <MetricCard
          label="Active / In Progress"
          value={metrics.active}
          subtext="Assigned or fitting underway"
          tone="neutral"
          onClick={() => {
            setStatusFilter('IN_PROGRESS');
            setView('DIRECTORY');
          }}
        />
        <MetricCard
          label="Completed Jobs"
          value={metrics.completed}
          subtext={`${crm.installers.filter((i) => i.active).length} active engineers`}
          tone="success"
          onClick={() => {
            setStatusFilter('COMPLETE');
            setView('DIRECTORY');
          }}
        />
      </section>

      {view === 'CALENDAR' && (
        <InstallationCalendar
          jobs={crm.installations}
          installers={crm.installers}
          onSelectJob={(job) => setSelectedJob(job)}
        />
      )}

      {view === 'ENGINEERS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {crm.installers.map((inst) => {
            const assignedCount = crm.installations.filter(
              (j) => j.installer === inst.name && j.status !== 'COMPLETE' && j.status !== 'CANCELLED',
            ).length;
            return (
              <div key={inst.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-[#0B1220]">{inst.name}</h3>
                    <div className="text-xs font-mono text-slate-500">{inst.id}</div>
                  </div>
                  <StatusBadge status={inst.active ? 'ACTIVE' : 'DRAFT'} label={inst.active ? 'ACTIVE' : 'INACTIVE'} />
                </div>
                <div className="text-xs text-slate-600">
                  <div>
                    <span className="text-slate-500">Areas:</span> {inst.areas || inst.region || 'UK'}
                  </div>
                  <div>
                    <span className="text-slate-500">Skills:</span> {inst.skills || 'General Fitting'}
                  </div>
                  <div className="mt-1 font-medium text-[#0B1220]">
                    Daily Capacity: {inst.dailyCapacity} • Active Jobs: {assignedCount}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'DIRECTORY' && (
        <>
          <SearchFilterBar
            searchValue={search}
            onSearchChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            searchPlaceholder="Search job ID, customer, vehicle reg, product, or engineer..."
            filters={
              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter installations by status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="UNASSIGNED">Unassigned Only</option>
                  <option value="NEW">NEW</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COMPLETE">COMPLETE</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
                <select
                  aria-label="Filter installations by engineer"
                  value={engineerFilter}
                  onChange={(e) => {
                    setEngineerFilter(e.target.value);
                    setPage(1);
                  }}
                  className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs"
                >
                  <option value="ALL">All Engineers</option>
                  <option value="Unassigned">Unassigned</option>
                  {crm.installers.map((inst) => (
                    <option key={inst.id} value={inst.name}>
                      {inst.name}
                    </option>
                  ))}
                </select>
              </div>
            }
          />

          {paged.length === 0 ? (
            <EmptyState
              title="No matching installation jobs"
              description="Adjust your search query, status filter, or engineer filter."
            />
          ) : (
            <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    <th className="py-3 px-4">Job ID</th>
                    <th className="py-3 px-4">Customer &amp; Vehicle</th>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">Slot &amp; Location</th>
                    <th className="py-3 px-4">Engineer</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.map((j) => (
                    <tr key={j.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{j.id}</td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#0B1220]">{j.customerName}</div>
                        <div className="text-xs font-mono text-slate-500">{j.vehicleReg}</div>
                      </td>
                      <td className="py-3 px-4 text-slate-800">{j.productName}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <div className="font-mono">{j.slot || '—'}</div>
                        <div>{j.location || '—'}</div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">{j.installer || 'Unassigned'}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={j.status} />
                      </td>
                      <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedJob(j)}
                          className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Details
                        </button>
                        {j.status !== 'COMPLETE' && j.status !== 'CANCELLED' && (
                          <button
                            type="button"
                            onClick={() => setAllocTarget(j)}
                            className="px-2.5 py-1 rounded border border-blue-200 bg-blue-50 text-xs font-medium text-blue-700 hover:bg-blue-100"
                          >
                            Allocate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableContainer>
          )}
        </>
      )}

      <DetailDrawer
        open={Boolean(selectedJob)}
        title={selectedJob ? `Installation ${selectedJob.id}` : ''}
        subtitle={selectedJob ? `${selectedJob.customerName} • ${selectedJob.vehicleReg}` : undefined}
        onClose={() => setSelectedJob(null)}
        footer={
          selectedJob && selectedJob.status !== 'COMPLETE' && selectedJob.status !== 'CANCELLED' ? (
            <>
              <button
                type="button"
                onClick={() => setAllocTarget(selectedJob)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <UserCheck className="w-3.5 h-3.5" />
                Allocate Engineer
              </button>
              <button
                type="button"
                onClick={() => setFinishTarget(selectedJob)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Finish Installation
              </button>
            </>
          ) : null
        }
      >
        {selectedJob && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge status={selectedJob.status} />
              <select
                aria-label="Update job status"
                value={selectedJob.status}
                disabled={selectedJob.status === 'COMPLETE'}
                onChange={async (e) => {
                  const nextStatus = e.target.value;
                  setErrorMsg('');
                  try {
                    await onUpdateStatus(selectedJob.id, nextStatus);
                    setSelectedJob({ ...selectedJob, status: nextStatus });
                    setSuccessMsg(`Job ${selectedJob.id} updated to ${nextStatus}.`);
                  } catch (err: any) {
                    setErrorMsg(err?.message || 'Status update failed.');
                  }
                }}
                className="px-2.5 py-1 border border-slate-300 rounded bg-white text-xs font-medium"
              >
                {['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <dl className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs">
              <div>
                <dt className="text-slate-500">Customer</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selectedJob.customerName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Vehicle Reg</dt>
                <dd className="font-mono text-slate-900 mt-0.5">{selectedJob.vehicleReg}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">Product</dt>
                <dd className="font-medium text-[#0B1220] mt-0.5">{selectedJob.productName}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Appointment Slot</dt>
                <dd className="font-mono text-slate-800 mt-0.5">{selectedJob.slot || '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Assigned Engineer</dt>
                <dd className="text-slate-800 mt-0.5">{selectedJob.installer || 'Unassigned'}</dd>
              </div>
            </dl>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                Installation Progress Timeline
              </h3>
              <ActivityTimeline events={buildJobTimeline(selectedJob)} />
            </div>
          </div>
        )}
      </DetailDrawer>

      <EngineerAllocationDialog
        open={Boolean(allocTarget)}
        job={allocTarget}
        installers={crm.installers}
        allJobs={crm.installations}
        onClose={() => setAllocTarget(null)}
        onAllocate={async (jobId, installer, slot) => {
          setErrorMsg('');
          setSuccessMsg('');
          await onAllocateInstaller(jobId, installer, slot);
          setSuccessMsg(`Assigned ${installer} to ${jobId}.`);
          if (selectedJob?.id === jobId) {
            setSelectedJob({ ...selectedJob, installer, slot: slot || selectedJob.slot, status: 'ASSIGNED' });
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(finishTarget)}
        title="Complete Installation Job?"
        description={
          finishTarget
            ? `Mark ${finishTarget.id} (${finishTarget.customerName} • ${finishTarget.vehicleReg}) as COMPLETE? This records completion and issues an invoice (ISSUED if unpaid, PAID if already verified paid).`
            : ''
        }
        confirmLabel="Complete Installation"
        busy={busy}
        onCancel={() => setFinishTarget(null)}
        onConfirm={async () => {
          if (!finishTarget) return;
          setBusy(true);
          setErrorMsg('');
          setSuccessMsg('');
          try {
            await onFinishInstallation(finishTarget.id);
            setSuccessMsg(`Installation ${finishTarget.id} completed.`);
            if (selectedJob?.id === finishTarget.id) {
              setSelectedJob({ ...selectedJob, status: 'COMPLETE' });
            }
            setFinishTarget(null);
          } catch (err: any) {
            setErrorMsg(err?.message || 'Failed to complete installation.');
            setFinishTarget(null);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
