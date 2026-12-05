'use client';

import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowUpDown,
  Package,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { Product } from '@/lib/api';
import { StaffUser, canDeleteProducts, formatGBP, isCrmRole } from '@/lib/types';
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
import { ProductEditorModal, resolveImageSrc } from '@/components/inventory/ProductEditorModal';
import { StockAdjustmentDialog } from '@/components/inventory/StockAdjustmentDialog';

const PAGE_SIZE = 15;

export function InventoryModule({
  user,
  products,
  onSaveProduct,
  onAdjustStock,
  onToggleStatus,
  onDeleteProduct,
}: {
  user: StaffUser;
  products: Product[];
  onSaveProduct: (editingId: string | null, payload: Record<string, unknown>) => Promise<void>;
  onAdjustStock: (productId: string, qtyOnHand: number) => Promise<void>;
  onToggleStatus: (productId: string, nextStatus: 'ACTIVE' | 'DRAFT') => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
}) {
  const [search, setSearch] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [installFilter, setInstallFilter] = useState<'ALL' | 'FITTED' | 'SELF_INSTALL'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'DRAFT'>('ALL');
  const [availFilter, setAvailFilter] = useState<'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
  const [sortBy, setSortBy] = useState<'NAME_ASC' | 'PRICE_ASC' | 'PRICE_DESC' | 'AVAIL_ASC' | 'SKU_ASC'>('NAME_ASC');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<Product | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockTarget, setStockTarget] = useState<Product | null>(null);
  const [statusTarget, setStatusTarget] = useState<{ product: Product; next: 'ACTIVE' | 'DRAFT' } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const showCost = isCrmRole(user.role);

  const metrics = useMemo(() => {
    let active = 0;
    let draft = 0;
    let qtyOnHand = 0;
    let reserved = 0;
    let outOfStock = 0;
    let lowStock = 0;

    for (const p of products) {
      if (p.status === 'DRAFT') draft += 1;
      else active += 1;
      const onHand = p.qtyOnHand ?? 0;
      const res = p.reservedQty ?? 0;
      const avail = Math.max(0, p.availableQty ?? onHand - res);
      qtyOnHand += onHand;
      reserved += res;
      if (avail <= 0) outOfStock += 1;
      else if (p.reorderPoint !== undefined && avail <= p.reorderPoint) lowStock += 1;
    }
    return {
      total: products.length,
      active,
      draft,
      qtyOnHand,
      reserved,
      available: Math.max(0, qtyOnHand - reserved),
      outOfStock,
      lowStock,
    };
  }, [products]);

  const brands = useMemo(() => ['ALL', ...Array.from(new Set(products.map((p) => p.brand).filter(Boolean))).sort()], [products]);
  const categories = useMemo(() => ['ALL', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort()], [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const avail = Math.max(0, p.availableQty ?? (p.qtyOnHand ?? 0) - (p.reservedQty ?? 0));
      if (brandFilter !== 'ALL' && p.brand !== brandFilter) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (installFilter === 'FITTED' && !p.installRequired) return false;
      if (installFilter === 'SELF_INSTALL' && p.installRequired) return false;
      if (statusFilter !== 'ALL' && (p.status || 'ACTIVE') !== statusFilter) return false;
      if (availFilter === 'IN_STOCK' && avail <= 0) return false;
      if (availFilter === 'LOW_STOCK' && (avail <= 0 || avail > (p.reorderPoint ?? 3))) return false;
      if (availFilter === 'OUT_OF_STOCK' && avail > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'PRICE_ASC') return Number(a.sellPrice) - Number(b.sellPrice);
      if (sortBy === 'PRICE_DESC') return Number(b.sellPrice) - Number(a.sellPrice);
      if (sortBy === 'SKU_ASC') return a.sku.localeCompare(b.sku);
      if (sortBy === 'AVAIL_ASC') {
        const avA = (a.qtyOnHand ?? 0) - (a.reservedQty ?? 0);
        const avB = (b.qtyOnHand ?? 0) - (b.reservedQty ?? 0);
        return avA - avB;
      }
      return a.name.localeCompare(b.name);
    });
  }, [products, search, brandFilter, categoryFilter, installFilter, statusFilter, availFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const hasActiveFilters =
    Boolean(search) ||
    brandFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    installFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    availFilter !== 'ALL';

  const clearFilters = () => {
    setSearch('');
    setBrandFilter('ALL');
    setCategoryFilter('ALL');
    setInstallFilter('ALL');
    setStatusFilter('ALL');
    setAvailFilter('ALL');
    setPage(1);
  };

  return (
    <div>
      <PageHeader
        title="Inventory &amp; Product Management"
        subtitle="Authorized product directory, safe stock reservations, and lifecycle safeguards."
        breadcrumbs={['Operations', 'Inventory']}
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setEditorOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        }
      />

      {errorMsg && <ErrorBanner message={errorMsg} onDismiss={() => setErrorMsg('')} />}
      {successMsg && (
        <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900">
          {successMsg}
        </div>
      )}

      {/* Inventory Overview Metrics with Drill-down */}
      <section aria-label="Inventory overview" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <MetricCard
          label="Total Products"
          value={metrics.total}
          subtext={`${metrics.active} active • ${metrics.draft} draft`}
          tone="primary"
          onClick={clearFilters}
        />
        <MetricCard
          label="Stock &amp; Reservations"
          value={`${metrics.available} avail`}
          subtext={`${metrics.qtyOnHand} on hand • ${metrics.reserved} reserved`}
          tone="success"
          onClick={() => {
            setAvailFilter('IN_STOCK');
            setPage(1);
          }}
        />
        <MetricCard
          label="Low Stock Alerts"
          value={metrics.lowStock}
          subtext="At or below product reorder point"
          tone={metrics.lowStock > 0 ? 'warning' : 'neutral'}
          onClick={() => {
            setAvailFilter('LOW_STOCK');
            setPage(1);
          }}
        />
        <MetricCard
          label="Out of Stock / Drafts"
          value={metrics.outOfStock}
          subtext={`${metrics.draft} archived in DRAFT`}
          tone={metrics.outOfStock > 0 ? 'warning' : 'neutral'}
          onClick={() => {
            setAvailFilter('OUT_OF_STOCK');
            setPage(1);
          }}
        />
      </section>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search product name, SKU, brand, or category..."
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by brand"
              value={brandFilter}
              onChange={(e) => {
                setBrandFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs text-slate-700"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b === 'ALL' ? 'All Brands' : b}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs text-slate-700"
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All Categories' : c}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by installation type"
              value={installFilter}
              onChange={(e) => {
                setInstallFilter(e.target.value as 'ALL' | 'FITTED' | 'SELF_INSTALL');
                setPage(1);
              }}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs text-slate-700"
            >
              <option value="ALL">All Types</option>
              <option value="FITTED">Fitted Only</option>
              <option value="SELF_INSTALL">Self-Install</option>
            </select>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'ALL' | 'ACTIVE' | 'DRAFT');
                setPage(1);
              }}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs text-slate-700"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DRAFT">DRAFT</option>
            </select>
            <select
              aria-label="Filter by availability"
              value={availFilter}
              onChange={(e) => {
                setAvailFilter(e.target.value as 'ALL' | 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK');
                setPage(1);
              }}
              className="px-2.5 py-1.5 border border-slate-200 rounded-md bg-white text-xs text-slate-700"
            >
              <option value="ALL">All Stock</option>
              <option value="IN_STOCK">In Stock</option>
              <option value="LOW_STOCK">Low Stock</option>
              <option value="OUT_OF_STOCK">Out of Stock</option>
            </select>
          </div>
        }
        rightSlot={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-600">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-2 py-1 border border-slate-200 rounded bg-white text-xs"
              >
                <option value="NAME_ASC">Name (A–Z)</option>
                <option value="SKU_ASC">SKU (A–Z)</option>
                <option value="PRICE_ASC">Price (Low–High)</option>
                <option value="PRICE_DESC">Price (High–Low)</option>
                <option value="AVAIL_ASC">Available (Low–High)</option>
              </select>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Clear All
              </button>
            )}
          </div>
        }
      />

      {paged.length === 0 ? (
        <EmptyState
          title="No products match your filters"
          description="Clear or adjust your search, brand, category, or stock availability filters."
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="px-3 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                Clear Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <TableContainer page={page} totalPages={totalPages} totalItems={filtered.length} onPageChange={setPage}>
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">Sell</th>
                {showCost && <th className="py-3 px-4 text-right">Cost</th>}
                <th className="py-3 px-4 text-right">Stock (Avail / On Hand / Res)</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paged.map((p) => {
                const onHand = p.qtyOnHand ?? 0;
                const res = p.reservedQty ?? 0;
                const avail = Math.max(0, onHand - res);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                          {p.imageUrl ? (
                            <img src={resolveImageSrc(p.imageUrl)} alt={p.name} className="w-full h-full object-contain" />
                          ) : (
                            <Package className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => setSelected(p)}
                            className="font-medium text-[#0B1220] hover:text-blue-700 text-left truncate max-w-[220px] block"
                          >
                            {p.name}
                          </button>
                          <div className="text-xs text-slate-500">
                            {p.brand} • {p.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700">{p.sku}</td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {p.installRequired ? 'Fitted' : 'Self-Install'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold tabular-nums">{formatGBP(p.sellPrice)}</td>
                    {showCost && (
                      <td className="py-3 px-4 text-right text-xs text-slate-600 tabular-nums">
                        {p.costPrice !== undefined ? formatGBP(p.costPrice) : '—'}
                      </td>
                    )}
                    <td className="py-3 px-4 text-right font-mono text-xs whitespace-nowrap">
                      <span className={avail <= 0 ? 'text-red-700 font-semibold' : 'text-emerald-800 font-semibold'}>
                        {avail}
                      </span>{' '}
                      / {onHand} / <span className="text-amber-800">{res}</span>
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={p.status || 'ACTIVE'} />
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setStockTarget(p)}
                        title="Adjust Stock"
                        aria-label={`Adjust stock for ${p.name}`}
                        className="p-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(p);
                          setEditorOpen(true);
                        }}
                        title="Edit Product"
                        aria-label={`Edit ${p.name}`}
                        className="p-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setStatusTarget({
                            product: p,
                            next: p.status === 'DRAFT' ? 'ACTIVE' : 'DRAFT',
                          })
                        }
                        title={p.status === 'DRAFT' ? 'Activate Product' : 'Archive to DRAFT'}
                        aria-label={p.status === 'DRAFT' ? `Activate ${p.name}` : `Archive ${p.name} to DRAFT`}
                        className="p-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <Archive className="w-3.5 h-3.5" />
                      </button>
                      {canDeleteProducts(user.role) && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          title="Delete Product"
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* Product Detail Drawer */}
      <DetailDrawer
        open={Boolean(selected)}
        title={selected ? selected.name : ''}
        subtitle={selected ? `${selected.sku} • ${selected.slug}` : undefined}
        onClose={() => setSelected(null)}
        footer={
          selected ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setStockTarget(selected);
                }}
                className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Adjust Stock
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(selected);
                  setEditorOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
              >
                Edit Product
              </button>
            </>
          ) : null
        }
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="w-24 h-24 rounded-md border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                {selected.imageUrl ? (
                  <img src={resolveImageSrc(selected.imageUrl)} alt={selected.name} className="w-full h-full object-contain" />
                ) : (
                  <Package className="w-8 h-8 text-slate-400" />
                )}
              </div>
              <div className="space-y-1">
                <StatusBadge status={selected.status || 'ACTIVE'} />
                <div className="text-xs text-slate-600">
                  {selected.brand} • {selected.category}
                </div>
                <div className="text-base font-semibold text-[#0B1220]">{formatGBP(selected.sellPrice)}</div>
                {showCost && selected.costPrice !== undefined && (
                  <div className="text-xs text-slate-500">Internal Cost: {formatGBP(selected.costPrice)}</div>
                )}
              </div>
            </div>

            <p className="text-slate-700 text-sm">{selected.summary || 'No summary provided.'}</p>

            <dl className="grid grid-cols-2 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs">
              <div>
                <dt className="text-slate-500">On Hand / Reserved</dt>
                <dd className="font-mono font-semibold text-[#0B1220] mt-0.5">
                  {selected.qtyOnHand ?? 0} / {selected.reservedQty ?? 0}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Subscription / Warranty</dt>
                <dd className="text-slate-800 mt-0.5">
                  {selected.subscriptionPlan || '—'} • {selected.warrantyMonths ?? 0} mo
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Certification</dt>
                <dd className="text-slate-800 mt-0.5">{selected.certification || '—'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Installation</dt>
                <dd className="text-slate-800 mt-0.5">
                  {selected.installRequired ? `Fitted (${selected.fittingMinutes} mins)` : 'Self-Install'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </DetailDrawer>

      <ProductEditorModal
        open={editorOpen}
        editingProduct={editingProduct}
        onClose={() => setEditorOpen(false)}
        onSave={async (id, payload) => {
          setErrorMsg('');
          setSuccessMsg('');
          await onSaveProduct(id, payload);
          setSuccessMsg(id ? 'Product updated successfully.' : 'New product created successfully.');
        }}
      />

      <StockAdjustmentDialog
        open={Boolean(stockTarget)}
        product={stockTarget}
        onClose={() => setStockTarget(null)}
        onConfirm={async (id, qty) => {
          setErrorMsg('');
          setSuccessMsg('');
          await onAdjustStock(id, qty);
          setSuccessMsg(`Stock quantity updated to ${qty}.`);
        }}
      />

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title={statusTarget?.next === 'DRAFT' ? 'Archive Product to DRAFT?' : 'Activate Product?'}
        description={
          statusTarget?.next === 'DRAFT'
            ? `Changing ${statusTarget.product.name} (${statusTarget.product.sku}) to DRAFT removes it from public catalogue discovery while preserving all historical records and identifiers.`
            : `Activating ${statusTarget?.product.name} (${statusTarget?.product.sku}) makes it visible on the public storefront.`
        }
        confirmLabel={statusTarget?.next === 'DRAFT' ? 'Archive to DRAFT' : 'Activate Product'}
        busy={busy}
        onCancel={() => setStatusTarget(null)}
        onConfirm={async () => {
          if (!statusTarget) return;
          setBusy(true);
          setErrorMsg('');
          setSuccessMsg('');
          try {
            await onToggleStatus(statusTarget.product.id, statusTarget.next);
            setSuccessMsg(`${statusTarget.product.sku} status changed to ${statusTarget.next}.`);
            setStatusTarget(null);
          } catch (err: any) {
            setErrorMsg(err?.message || 'Failed to update product status.');
            setStatusTarget(null);
          } finally {
            setBusy(false);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Permanently Delete Product?"
        description={
          deleteTarget
            ? `Delete ${deleteTarget.name} (SKU: ${deleteTarget.sku}) permanently? Products with active reservations or existing bookings are protected and must be archived to DRAFT instead.`
            : ''
        }
        confirmLabel="Delete Permanently"
        tone="danger"
        busy={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          setBusy(true);
          setErrorMsg('');
          setSuccessMsg('');
          try {
            await onDeleteProduct(deleteTarget.id);
            setSuccessMsg(`Deleted synthetic product ${deleteTarget.sku}.`);
            setDeleteTarget(null);
          } catch (err: any) {
            setErrorMsg(err?.message || 'Failed to delete product.');
            setDeleteTarget(null);
          } finally {
            setBusy(false);
          }
        }}
      />
    </div>
  );
}
