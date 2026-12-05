'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react';
import { Product, WEB_BASE } from '@/lib/api';
import { ConfirmDialog } from '@/components/ui/AdminUI';

type EditorSection = 'BASIC' | 'IMAGES' | 'PRICING' | 'STOCK';

export function resolveImageSrc(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${WEB_BASE}${url}`;
  return url;
}

export function ProductEditorModal({
  open,
  editingProduct,
  onClose,
  onSave,
}: {
  open: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (editingId: string | null, payload: Record<string, unknown>) => Promise<void>;
}) {
  const [section, setSection] = useState<EditorSection>('BASIC');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  const [form, setForm] = useState({
    name: '',
    sku: '',
    brand: '',
    category: '',
    itemType: 'SERVICE' as 'GOODS' | 'SERVICE' | 'BUNDLE',
    status: 'ACTIVE' as 'ACTIVE' | 'DRAFT',
    unit: 'pcs',
    summary: '',
    imageUrl: '',
    images: [] as string[],
    sellPrice: '',
    wasPrice: '',
    costPrice: '',
    installRequired: true,
    fittingMinutes: '',
    subscriptionPlan: '',
    warrantyMonths: '',
    certification: '',
    qtyOnHand: '',
    reorderPoint: '',
    dailyCapacity: '',
  });

  useEffect(() => {
    if (!open) return;
    setSection('BASIC');
    setErrorMsg('');
    setDirty(false);
    setConfirmDiscard(false);
    setNewGalleryUrl('');

    if (editingProduct) {
      const imgs =
        editingProduct.images && editingProduct.images.length > 0
          ? editingProduct.images
          : editingProduct.imageUrl
          ? [editingProduct.imageUrl]
          : [];
      setForm({
        name: editingProduct.name || '',
        sku: editingProduct.sku || '',
        brand: editingProduct.brand || '',
        category: editingProduct.category || '',
        itemType: editingProduct.itemType || 'GOODS',
        status: editingProduct.status || 'ACTIVE',
        unit: editingProduct.unit || 'pcs',
        summary: editingProduct.summary || '',
        imageUrl: editingProduct.imageUrl || imgs[0] || '',
        images: imgs,
        sellPrice: String(editingProduct.sellPrice ?? ''),
        wasPrice: editingProduct.wasPrice !== undefined && editingProduct.wasPrice !== null ? String(editingProduct.wasPrice) : '',
        costPrice: String(editingProduct.costPrice ?? 0),
        installRequired: Boolean(editingProduct.installRequired),
        fittingMinutes: String(editingProduct.fittingMinutes ?? 0),
        subscriptionPlan: editingProduct.subscriptionPlan || '',
        warrantyMonths: String(editingProduct.warrantyMonths ?? 24),
        certification: editingProduct.certification || '',
        qtyOnHand: String(editingProduct.qtyOnHand ?? 0),
        reorderPoint: String(editingProduct.reorderPoint ?? 3),
        dailyCapacity: String(editingProduct.dailyCapacity ?? 4),
      });
    } else {
      setForm({
        name: '',
        sku: '',
        brand: '',
        category: '',
        itemType: 'SERVICE',
        status: 'ACTIVE',
        unit: 'pcs',
        summary: '',
        imageUrl: '',
        images: [],
        sellPrice: '',
        wasPrice: '',
        costPrice: '',
        installRequired: true,
        fittingMinutes: '',
        subscriptionPlan: '',
        warrantyMonths: '',
        certification: '',
        qtyOnHand: '',
        reorderPoint: '',
        dailyCapacity: '',
      });
    }
  }, [open, editingProduct]);

  const updateField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const requestClose = () => {
    if (busy) return;
    if (dirty) {
      setConfirmDiscard(true);
    } else {
      onClose();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || form.name.trim().length < 2) {
      setErrorMsg('Product name must be at least 2 characters.');
      setSection('BASIC');
      return;
    }
    if (!editingProduct && !form.sku.trim()) {
      setErrorMsg('SKU is required for new products.');
      setSection('BASIC');
      return;
    }
    const sellPrice = Number(form.sellPrice);
    if (!Number.isFinite(sellPrice) || sellPrice <= 0) {
      setErrorMsg('Selling price must be greater than £0.00.');
      setSection('PRICING');
      return;
    }
    const costPrice = Number(form.costPrice);
    if (!Number.isFinite(costPrice) || costPrice < 0) {
      setErrorMsg('Internal cost price cannot be negative.');
      setSection('PRICING');
      return;
    }
    const qtyOnHand = Number(form.qtyOnHand);
    const reserved = editingProduct?.reservedQty ?? 0;
    if (!Number.isInteger(qtyOnHand) || qtyOnHand < 0) {
      setErrorMsg('Quantity on hand must be a non-negative whole number.');
      setSection('STOCK');
      return;
    }
    if (qtyOnHand < reserved) {
      setErrorMsg(`Quantity on hand (${qtyOnHand}) cannot be lower than reserved quantity (${reserved}).`);
      setSection('STOCK');
      return;
    }

    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        name: form.name.trim(),
        brand: form.brand.trim(),
        category: form.category.trim(),
        itemType: form.itemType,
        status: form.status,
        unit: form.unit.trim() || 'pcs',
        summary: form.summary.trim(),
        imageUrl: form.imageUrl.trim() || form.images[0] || '/images/products/magnetic-pod.png',
        images: form.images.length > 0 ? form.images : [form.imageUrl.trim() || '/images/products/magnetic-pod.png'],
        sellPrice,
        wasPrice: form.wasPrice.trim() ? Number(form.wasPrice) : null,
        costPrice,
        installRequired: form.installRequired,
        fittingMinutes: Number(form.fittingMinutes) || 0,
        subscriptionPlan: form.subscriptionPlan.trim(),
        warrantyMonths: Number(form.warrantyMonths) || 24,
        certification: form.certification.trim(),
        qtyOnHand,
        reorderPoint: Number(form.reorderPoint) || 0,
        dailyCapacity: Math.max(1, Number(form.dailyCapacity) || 1),
      };
      if (!editingProduct) {
        payload.sku = form.sku.trim();
      }
      await onSave(editingProduct ? editingProduct.id : null, payload);
      setDirty(false);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save product.');
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4" role="dialog" aria-modal="true" aria-label={editingProduct ? 'Edit Product' : 'Create Product'}>
        <div className="fixed inset-0 bg-slate-900/40" onClick={requestClose} aria-hidden="true" />
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative z-10 w-full max-w-3xl max-h-[92vh] bg-white border border-slate-200 rounded-xl shadow-xl flex flex-col overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#0B1220]">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Create New Product'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 font-mono">
                {editingProduct ? `ID: ${editingProduct.id} • SKU: ${editingProduct.sku} (immutable)` : 'Synthetic or new catalogue item'}
              </p>
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close product editor"
              className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-5 pt-3 border-b border-slate-200 bg-slate-50 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'BASIC', label: '1. Basic & Specs' },
                { id: 'IMAGES', label: '2. Images' },
                { id: 'PRICING', label: '3. Pricing & Packages' },
                { id: 'STOCK', label: '4. Stock & Status' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id)}
                className={`px-3 py-2 text-xs font-medium rounded-t-md border-b-2 transition-colors ${
                  section === tab.id
                    ? 'border-blue-600 text-blue-700 bg-white'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 text-sm">
            {errorMsg && (
              <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-900">
                <AlertCircle className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {section === 'BASIC' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="prod-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Product Name *
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-600"
                  />
                </div>
                <div>
                  <label htmlFor="prod-sku" className="block text-xs font-medium text-slate-700 mb-1">
                    SKU {editingProduct ? '(Immutable)' : '*'}
                  </label>
                  <input
                    id="prod-sku"
                    type="text"
                    disabled={Boolean(editingProduct)}
                    value={form.sku}
                    onChange={(e) => updateField('sku', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs disabled:bg-slate-100 disabled:text-slate-500"
                  />
                </div>
                <div>
                  <label htmlFor="prod-type" className="block text-xs font-medium text-slate-700 mb-1">
                    Item Type
                  </label>
                  <select
                    id="prod-type"
                    value={form.itemType}
                    onChange={(e) => updateField('itemType', e.target.value as 'GOODS' | 'SERVICE' | 'BUNDLE')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                  >
                    <option value="GOODS">GOODS</option>
                    <option value="SERVICE">SERVICE</option>
                    <option value="BUNDLE">BUNDLE</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="prod-brand" className="block text-xs font-medium text-slate-700 mb-1">
                    Brand
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    value={form.brand}
                    onChange={(e) => updateField('brand', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-category" className="block text-xs font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <input
                    id="prod-category"
                    type="text"
                    value={form.category}
                    onChange={(e) => updateField('category', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="prod-summary" className="block text-xs font-medium text-slate-700 mb-1">
                    Product Summary
                  </label>
                  <textarea
                    id="prod-summary"
                    rows={3}
                    value={form.summary}
                    onChange={(e) => updateField('summary', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            )}

            {section === 'IMAGES' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="prod-primary-img" className="block text-xs font-medium text-slate-700 mb-1">
                    Primary Image URL
                  </label>
                  <input
                    id="prod-primary-img"
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) => updateField('imageUrl', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>

                <div className="flex items-center gap-4 p-3 rounded-lg border border-slate-200 bg-slate-50">
                  <div className="w-20 h-20 rounded-md border border-slate-200 bg-white flex items-center justify-center overflow-hidden shrink-0">
                    {form.imageUrl ? (
                      <img src={resolveImageSrc(form.imageUrl)} alt="Primary preview" className="w-full h-full object-contain" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div className="text-xs text-slate-600">
                    <div className="font-medium text-[#0B1220]">Primary Catalogue Thumbnail</div>
                    <p className="mt-0.5">External unapproved storage uploads are disabled. Use existing verified product asset paths.</p>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-700 mb-2">Gallery References ({form.images.length})</div>
                  <div className="space-y-2">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 rounded border border-slate-200 bg-white">
                        <span className="font-mono text-xs text-slate-700 flex-1 truncate">{img}</span>
                        <button
                          type="button"
                          onClick={() => updateField('imageUrl', img)}
                          className="px-2 py-1 rounded border border-slate-200 text-xs text-slate-700 hover:bg-slate-50"
                        >
                          Set Primary
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateField(
                              'images',
                              form.images.filter((_, i) => i !== idx),
                            )
                          }
                          aria-label={`Remove image ${idx + 1}`}
                          className="p-1 text-red-700 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={newGalleryUrl}
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="/images/products/..."
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newGalleryUrl.trim()) return;
                        updateField('images', [...form.images, newGalleryUrl.trim()]);
                        setNewGalleryUrl('');
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-slate-200 bg-slate-50 text-xs font-medium hover:bg-slate-100"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add URL
                    </button>
                  </div>
                </div>
              </div>
            )}

            {section === 'PRICING' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-sell" className="block text-xs font-medium text-slate-700 mb-1">
                    Selling Price (GBP) *
                  </label>
                  <input
                    id="prod-sell"
                    type="number"
                    step="0.01"
                    value={form.sellPrice}
                    onChange={(e) => updateField('sellPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-was" className="block text-xs font-medium text-slate-700 mb-1">
                    Was Price (Optional GBP)
                  </label>
                  <input
                    id="prod-was"
                    type="number"
                    step="0.01"
                    value={form.wasPrice}
                    onChange={(e) => updateField('wasPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-cost" className="block text-xs font-medium text-slate-700 mb-1">
                    Internal Cost Price (GBP)
                  </label>
                  <input
                    id="prod-cost"
                    type="number"
                    step="0.01"
                    value={form.costPrice}
                    onChange={(e) => updateField('costPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-sub" className="block text-xs font-medium text-slate-700 mb-1">
                    Subscription Plan
                  </label>
                  <input
                    id="prod-sub"
                    type="text"
                    value={form.subscriptionPlan}
                    onChange={(e) => updateField('subscriptionPlan', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-warranty" className="block text-xs font-medium text-slate-700 mb-1">
                    Warranty (Months)
                  </label>
                  <input
                    id="prod-warranty"
                    type="number"
                    value={form.warrantyMonths}
                    onChange={(e) => updateField('warrantyMonths', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-cert" className="block text-xs font-medium text-slate-700 mb-1">
                    Certification
                  </label>
                  <input
                    id="prod-cert"
                    type="text"
                    value={form.certification}
                    onChange={(e) => updateField('certification', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center gap-3 pt-1">
                  <input
                    id="prod-install"
                    type="checkbox"
                    checked={form.installRequired}
                    onChange={(e) => updateField('installRequired', e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                  />
                  <label htmlFor="prod-install" className="text-sm text-slate-800">
                    Requires professional installation (fitting minutes: {form.fittingMinutes || 0} mins)
                  </label>
                </div>
              </div>
            )}

            {section === 'STOCK' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prod-qty" className="block text-xs font-medium text-slate-700 mb-1">
                    Quantity On Hand *
                  </label>
                  <input
                    id="prod-qty"
                    type="number"
                    value={form.qtyOnHand}
                    onChange={(e) => updateField('qtyOnHand', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                  {editingProduct && (
                    <p className="text-xs text-slate-500 mt-1">
                      Reserved: <strong className="font-mono">{editingProduct.reservedQty ?? 0}</strong> (cannot set below reserved)
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="prod-reorder" className="block text-xs font-medium text-slate-700 mb-1">
                    Reorder Threshold
                  </label>
                  <input
                    id="prod-reorder"
                    type="number"
                    value={form.reorderPoint}
                    onChange={(e) => updateField('reorderPoint', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-cap" className="block text-xs font-medium text-slate-700 mb-1">
                    Daily Fitting Capacity
                  </label>
                  <input
                    id="prod-cap"
                    type="number"
                    min={1}
                    value={form.dailyCapacity}
                    onChange={(e) => updateField('dailyCapacity', e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label htmlFor="prod-status" className="block text-xs font-medium text-slate-700 mb-1">
                    Lifecycle Status
                  </label>
                  <select
                    id="prod-status"
                    value={form.status}
                    onChange={(e) => updateField('status', e.target.value as 'ACTIVE' | 'DRAFT')}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                  >
                    <option value="ACTIVE">ACTIVE (Visible on public storefront)</option>
                    <option value="DRAFT">DRAFT (Archived / hidden from public storefront)</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <span className="text-xs text-slate-500 whitespace-nowrap">
              {dirty ? 'Unsaved changes' : editingProduct ? 'All changes saved' : 'Ready to create'}
            </span>
            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={requestClose}
                className="px-3.5 py-2 rounded-md border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard Unsaved Changes?"
        description="You have unsaved product changes. Closing now will discard them."
        confirmLabel="Discard Changes"
        tone="danger"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setConfirmDiscard(false);
          setDirty(false);
          onClose();
        }}
      />
    </>
  );
}
