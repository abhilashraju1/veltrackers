'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { InstallationJob, InstallerRecord } from '@/lib/types';
import { EmptyState, StatusBadge } from '@/components/ui/AdminUI';

type CalendarMode = 'DAY' | 'WEEK' | 'MONTH';

function parseJobDate(slot?: string | null): { date: string; time: string } {
  if (!slot) return { date: '', time: '' };
  const parts = slot.trim().split(/\s+/);
  return { date: parts[0] || '', time: parts[1] || '' };
}

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function InstallationCalendar({
  jobs,
  installers,
  onSelectJob,
}: {
  jobs: InstallationJob[];
  installers: InstallerRecord[];
  onSelectJob: (job: InstallationJob) => void;
}) {
  const [mode, setMode] = useState<CalendarMode>('WEEK');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [engineerFilter, setEngineerFilter] = useState('ALL');

  const initialDate = useMemo(() => {
    const firstDated = jobs.find((j) => /^\d{4}-\d{2}-\d{2}/.test(j.slot || ''));
    if (firstDated?.slot) {
      return firstDated.slot.split(/\s+/)[0];
    }
    return toIsoDate(new Date());
  }, [jobs]);

  const [anchorDate, setAnchorDate] = useState<string>(initialDate);

  const filteredJobs = useMemo(() => {
    return jobs.filter((j) => {
      if (statusFilter !== 'ALL' && j.status !== statusFilter) return false;
      if (engineerFilter !== 'ALL' && (j.installer || 'Unassigned') !== engineerFilter) return false;
      return true;
    });
  }, [jobs, statusFilter, engineerFilter]);

  const shiftAnchor = (dir: -1 | 1) => {
    const d = new Date(`${anchorDate}T12:00:00`);
    if (Number.isNaN(d.getTime())) return;
    if (mode === 'DAY') d.setDate(d.getDate() + dir);
    else if (mode === 'WEEK') d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir);
    setAnchorDate(toIsoDate(d));
  };

  const visibleDates = useMemo(() => {
    const base = new Date(`${anchorDate}T12:00:00`);
    if (Number.isNaN(base.getTime())) return [anchorDate];

    if (mode === 'DAY') {
      return [toIsoDate(base)];
    }
    if (mode === 'WEEK') {
      const dayOfWeek = base.getDay(); // 0=Sun
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const start = new Date(base);
      start.setDate(base.getDate() + mondayOffset);
      return Array.from({ length: 7 }, (_, i) => {
        const cur = new Date(start);
        cur.setDate(start.getDate() + i);
        return toIsoDate(cur);
      });
    }
    // MONTH
    const year = base.getFullYear();
    const month = base.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) =>
      toIsoDate(new Date(year, month, i + 1)),
    );
  }, [anchorDate, mode]);

  const jobsByDate = useMemo(() => {
    const map: Record<string, InstallationJob[]> = {};
    for (const j of filteredJobs) {
      const { date } = parseJobDate(j.slot);
      if (!date) continue;
      if (!map[date]) map[date] = [];
      map[date].push(j);
    }
    return map;
  }, [filteredJobs]);

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
            {(['DAY', 'WEEK', 'MONTH'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-2.5 py-1 rounded text-xs font-medium ${
                  mode === m ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {m.charAt(0) + m.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftAnchor(-1)}
              aria-label="Previous period"
              className="p-1.5 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAnchorDate(toIsoDate(new Date()))}
              className="px-2.5 py-1 rounded border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftAnchor(1)}
              aria-label="Next period"
              className="p-1.5 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-700 px-2">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {anchorDate} (UK Local)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Calendar status filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs"
          >
            <option value="ALL">All Statuses</option>
            {['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            aria-label="Calendar engineer filter"
            value={engineerFilter}
            onChange={(e) => setEngineerFilter(e.target.value)}
            className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs"
          >
            <option value="ALL">All Engineers</option>
            <option value="Unassigned">Unassigned</option>
            {installers.map((inst) => (
              <option key={inst.id} value={inst.name}>
                {inst.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visibleDates.length === 0 ? (
        <EmptyState title="No calendar dates" description="Adjust your date selection." />
      ) : (
        <div
          className={`grid gap-3 ${
            mode === 'DAY'
              ? 'grid-cols-1'
              : mode === 'WEEK'
              ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-7'
              : 'grid-cols-1 sm:grid-cols-3 lg:grid-cols-7'
          }`}
        >
          {visibleDates.map((dateStr) => {
            const dayJobs = jobsByDate[dateStr] || [];
            return (
              <div key={dateStr} className="bg-white border border-slate-200 rounded-lg p-3 min-h-[120px] flex flex-col">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-2">
                  <span className="font-mono text-xs font-semibold text-[#0B1220]">{dateStr}</span>
                  <span className="text-[11px] text-slate-500">{dayJobs.length}</span>
                </div>
                {dayJobs.length === 0 ? (
                  <p className="text-xs text-slate-400 my-auto text-center">No jobs</p>
                ) : (
                  <div className="space-y-2">
                    {dayJobs.map((j) => {
                      const { time } = parseJobDate(j.slot);
                      return (
                        <button
                          key={j.id}
                          type="button"
                          onClick={() => onSelectJob(j)}
                          className="w-full text-left p-2 rounded-md border border-slate-200 bg-slate-50/70 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[11px] font-semibold text-blue-700">
                              {time || 'TBD'}
                            </span>
                            <StatusBadge status={j.status} />
                          </div>
                          <div className="text-xs font-medium text-[#0B1220] truncate mt-1">{j.customerName}</div>
                          <div className="text-[11px] font-mono text-slate-500 truncate">
                            {j.id} • {j.installer || 'Unassigned'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
