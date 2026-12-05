'use client';

import React, { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Product } from '@/lib/api';
import { CrmOverview, StaffUser, canDeleteProducts, isInstallerRole } from '@/lib/types';
import { FleetLiveMap } from '@/components/FleetLiveMap';
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  PageHeader,
  SearchFilterBar,
  StatusBadge,
  TableContainer,
} from '@/components/ui/AdminUI';

export function InventoryPreservedModule({
  user,
  products,
  onToggleStock,
  onSaveProduct,
  onDeleteProduct,
}: {
  user: StaffUser;
  products: Product[];
  onToggleStock: (id: string) => Promise<void>;
  onSaveProduct: (editingId: string | null, payload: Record<string, unknown>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'ACTIVE' | 'DRAFT' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    name: '',
    summary: '',
    itemType: 'GOODS' as 'GOODS' | 'SERVICE' | 'BUNDLE',
    status: 'ACTIVE' as 'ACTIVE' | 'DRAFT',
    brand: 'ScorpionTrack',
    category: 'S5 Trackers',
    sku: '',
    sellPrice: '159',
    costPrice: '85',
    qtyOnHand: '12',
    reorderPoint: '3',
    installRequired: true,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const avail = p.availableQty ?? p.qtyOnHand ?? 0;
      if (filter === 'ACTIVE' && p.status !== 'ACTIVE') return false;
      if (filter === 'DRAFT' && p.status !== 'DRAFT') return false;
      if (filter === 'LOW_STOCK' && (avail <= 0 || avail > (p.reorderPoint ?? 3))) return false;
      if (filter === 'OUT_OF_STOCK' && avail > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, filter]);

  const pageSize = 15;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      summary: '',
      itemType: 'GOODS',
      status: 'ACTIVE',
      brand: 'ScorpionTrack',
      category: 'S5 Trackers',
      sku: '',
      sellPrice: '159',
      costPrice: '85',
      qtyOnHand: '12',
      reorderPoint: '3',
      installRequired: true,
    });
    setShowModal(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      summary: p.summary || '',
      itemType: p.itemType || 'GOODS',
      status: p.status || 'ACTIVE',
      brand: p.brand,
      category: p.category,
      sku: p.sku,
      sellPrice: String(p.sellPrice),
      costPrice: String(p.costPrice ?? 0),
      qtyOnHand: String(p.qtyOnHand ?? 0),
      reorderPoint: String(p.reorderPoint ?? 3),
      installRequired: p.installRequired,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await onSaveProduct(editing ? editing.id : null, {
        name: form.name,
        summary: form.summary,
        itemType: form.itemType,
        status: form.status,
        brand: form.brand,
        category: form.category,
        sku: form.sku,
        sellPrice: Number(form.sellPrice),
        costPrice: Number(form.costPrice),
        qtyOnHand: Number(form.qtyOnHand),
        reorderPoint: Number(form.reorderPoint),
        installRequired: form.installRequired,
      });
      setShowModal(false);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save product.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Inventory &amp; Catalogue (Preserved)"
        subtitle="Existing inventory management preserved pending full VEL.11 redesign."
        breadcrumbs={['Operations', 'Inventory']}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Item
          </button>
        }
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search product name, SKU, brand, or category..."
        filters={
          <div className="flex flex-wrap gap-1.5">
            {(['ALL', 'ACTIVE', 'DRAFT', 'LOW_STOCK', 'OUT_OF_STOCK'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => {
                  setFilter(f);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded text-xs font-medium border ${
                  filter === f
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        }
      />

      {paged.length === 0 ? (
        <EmptyState title="No products found" description="Try adjusting your inventory search or status filter." />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4 text-right">Sell Price</th>
                <th className="py-3 px-4 text-right">On Hand</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{p.sku}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0B1220]">{p.name}</div>
                    <div className="text-xs text-slate-500">
                      {p.brand} • {p.category}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold tabular-nums">£{Number(p.sellPrice).toFixed(2)}</td>
                  <td className="py-3 px-4 text-right font-mono text-xs">{p.qtyOnHand ?? 0}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={p.status || 'ACTIVE'} />
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onToggleStock(p.id)}
                      className="px-2 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      {p.inStock ? 'In Stock' : 'Out'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.name}`}
                      className="p-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-100"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    {canDeleteProducts(user.role) && (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(p.id)}
                        aria-label={`Delete ${p.name}`}
                        className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Product Editor">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => !busy && setShowModal(false)} />
          <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-lg bg-white border border-slate-200 rounded-lg shadow-xl p-5 space-y-3 text-sm">
            <h2 className="text-base font-semibold text-[#0B1220]">{editing ? 'Edit Product' : 'Add Product'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">SKU</label>
                <input
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as 'ACTIVE' | 'DRAFT' })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded bg-white"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DRAFT">DRAFT</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Sell Price (GBP)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={form.sellPrice}
                  onChange={(e) => setForm({ ...form, sellPrice: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Qty On Hand</label>
                <input
                  type="number"
                  required
                  value={form.qtyOnHand}
                  onChange={(e) => setForm({ ...form, qtyOnHand: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-3 py-1.5 rounded border border-slate-200 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-3 py-1.5 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Delete Product"
        description={`Delete product ${confirmDeleteId}? This action is permanent.`}
        confirmLabel="Delete"
        tone="danger"
        busy={busy}
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          setBusy(true);
          try {
            await onDeleteProduct(confirmDeleteId);
            setConfirmDeleteId(null);
          } catch (err: any) {
            setErrorMsg(err?.message || 'Failed to delete product.');
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}

export function InstallationsPreservedModule({
  user,
  crm,
  onAllocateInstaller,
  onUpdateStatus,
  onFinishInstallation,
}: {
  user: StaffUser;
  crm: CrmOverview;
  onAllocateInstaller: (jobId: string, installer: string) => Promise<void>;
  onUpdateStatus: (jobId: string, status: string) => Promise<void>;
  onFinishInstallation: (jobId: string) => Promise<void>;
}) {
  const installerOnly = isInstallerRole(user.role);
  const [errorMsg, setErrorMsg] = useState('');

  return (
    <div>
      <PageHeader
        title={installerOnly ? 'My Assigned Installations' : 'Installations & Engineer Dispatch'}
        subtitle={
          installerOnly
            ? 'Role-restricted view showing only installation jobs assigned to your account.'
            : 'Existing installation dispatch preserved pending full VEL.12 redesign.'
        }
        breadcrumbs={['Operations', 'Installations']}
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}

      {crm.installations.length === 0 ? (
        <EmptyState title="No installation jobs" description="No installation jobs are currently available for your role." />
      ) : (
        <TableContainer>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Job ID</th>
                <th className="py-3 px-4">Customer &amp; Vehicle</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Installer</th>
                <th className="py-3 px-4">Slot</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {crm.installations.map((j) => (
                <tr key={j.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{j.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[#0B1220]">{j.customerName}</div>
                    <div className="text-xs font-mono text-slate-500">{j.vehicleReg}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-800">{j.productName}</td>
                  <td className="py-3 px-4">
                    {!installerOnly && crm.installers.length > 0 ? (
                      <select
                        aria-label={`Assign installer for ${j.id}`}
                        value={j.installer || ''}
                        onChange={async (e) => {
                          setErrorMsg('');
                          try {
                            await onAllocateInstaller(j.id, e.target.value);
                          } catch (err: any) {
                            setErrorMsg(err?.message || 'Allocation failed.');
                          }
                        }}
                        className="px-2 py-1 border border-slate-300 rounded bg-white text-xs"
                      >
                        <option value="">Unassigned</option>
                        {crm.installers.map((inst) => (
                          <option key={inst.id} value={inst.name}>
                            {inst.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs text-slate-700">{j.installer || 'Unassigned'}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{j.slot || '—'}</td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Status for ${j.id}`}
                      value={j.status}
                      onChange={async (e) => {
                        setErrorMsg('');
                        try {
                          await onUpdateStatus(j.id, e.target.value);
                        } catch (err: any) {
                          setErrorMsg(err?.message || 'Status update failed.');
                        }
                      }}
                      className="px-2 py-1 border border-slate-300 rounded bg-white text-xs font-medium"
                    >
                      {['NEW', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETE', 'CANCELLED'].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {j.status !== 'COMPLETE' && (
                      <button
                        type="button"
                        onClick={async () => {
                          setErrorMsg('');
                          try {
                            await onFinishInstallation(j.id);
                          } catch (err: any) {
                            setErrorMsg(err?.message || 'Completion failed.');
                          }
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
                      >
                        Finish Job
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableContainer>
      )}
    </div>
  );
}

export function FleetPreservedModule() {
  return (
    <div>
      <PageHeader
        title="Fleet Telemetry (Preserved)"
        subtitle="Authenticated live fleet console preserved pending full VEL.13 redesign."
        breadcrumbs={['Operations', 'Fleet']}
      />
      <FleetLiveMap />
    </div>
  );
}
