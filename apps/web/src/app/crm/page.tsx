'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Lock,
  LogOut,
  Users,
  FileText,
  ShoppingBag,
  Activity,
  Send,
  CheckCircle2,
  Plus,
  ShieldCheck,
  ExternalLink,
  BookOpen,
  Pencil,
  Trash2,
  Search,
  X,
  CreditCard,
  Mail,
  Star,
} from 'lucide-react';
import { apiFetch, Product } from '@/lib/api';
import { FleetLiveMap } from '@/components/FleetLiveMap';

type SimpleTab = 'quotations' | 'crm' | 'orders' | 'monitoring';

export default function CrmPortalPage() {
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [email, setEmail] = useState('admin@onine.in');
  const [password, setPassword] = useState('password');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<SimpleTab>('quotations');

  const [crm, setCrm] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('159');
  const [newProdInstall, setNewProdInstall] = useState(false);

  // Inventory Console state
  const [invSearch, setInvSearch] = useState('');
  const [invPage, setInvPage] = useState(1);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [itemModalTab, setItemModalTab] = useState<'GENERAL' | 'PRICING' | 'IDENT'>('GENERAL');
  const [itemForm, setItemForm] = useState({
    name: '',
    summary: '',
    itemType: 'GOODS' as 'GOODS' | 'SERVICE' | 'BUNDLE',
    status: 'ACTIVE' as 'ACTIVE' | 'DRAFT',
    unit: 'pcs',
    brand: 'ScorpionTrack',
    category: 'S5 Trackers',
    sku: '',
    sellPrice: '159',
    costPrice: '85',
    fittingMinutes: '90',
    qtyOnHand: '12',
    reorderPoint: '3',
    dailyCapacity: '4',
    installRequired: true,
  });

  const loadData = async () => {
    try {
      const [overview, prodRes] = await Promise.all([
        apiFetch<any>('/crm/overview'),
        apiFetch<{ items: Product[] }>('/products'),
      ]);
      setCrm(overview);
      setProducts(prodRes.items);
      if (!selectedQuoteId && overview.quotations?.length > 0) {
        setSelectedQuoteId(overview.quotations[0].id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? sessionStorage.getItem('vlt_user') : null;
    if (saved) setUser(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await apiFetch<{ token: string; user: { name: string; email: string; role: string } }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password }) },
      );
      sessionStorage.setItem('vlt_user', JSON.stringify(res.user));
      setUser(res.user);
    } catch {
      setLoginError('Invalid credentials. Use admin@onine.in / password.');
    }
  };

  const handleAcceptReply = async (quoteId: string) => {
    await apiFetch(`/quotations/${quoteId}/accept-reply`, {
      method: 'POST',
      body: JSON.stringify({ replyText: replyDrafts[quoteId] || '' }),
    });
    await loadData();
  };

  const handleJobStatus = async (jobId: string, status: string) => {
    await apiFetch(`/installations/${jobId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadData();
  };

  const handleFollowUpDone = async (id: string) => {
    await apiFetch(`/follow-ups/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'DONE' }),
    });
    await loadData();
  };

  const handleToggleStock = async (id: string) => {
    await apiFetch(`/products/${id}/toggle-stock`, { method: 'PATCH' });
    await loadData();
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;
    await apiFetch('/products', {
      method: 'POST',
      body: JSON.stringify({
        name: newProdName,
        sellPrice: Number(newProdPrice || 159),
        installRequired: newProdInstall,
      }),
    });
    setNewProdName('');
    await loadData();
  };

  const handleAcceptLead = async (enquiryId: string) => {
    await apiFetch(`/enquiries/${enquiryId}/accept`, { method: 'PATCH' });
    await loadData();
  };

  const handleAllocateInstaller = async (jobId: string, installer: string) => {
    await apiFetch(`/installations/${jobId}/allocate`, {
      method: 'PATCH',
      body: JSON.stringify({ installer }),
    });
    await loadData();
  };

  const handleFinishInstallation = async (jobId: string) => {
    await apiFetch(`/installations/${jobId}/finish`, { method: 'PATCH' });
    await loadData();
  };

  const handleConfirmPayment = async (quoteId: string) => {
    await apiFetch('/payments/confirm', {
      method: 'POST',
      body: JSON.stringify({ quoteId, method: 'ADMIN_CONFIRMED' }),
    });
    await loadData();
  };

  const openCreateItemModal = () => {
    setEditingProduct(null);
    setItemModalTab('GENERAL');
    setItemForm({
      name: '',
      summary: '',
      itemType: 'GOODS',
      status: 'ACTIVE',
      unit: 'pcs',
      brand: 'ScorpionTrack',
      category: 'S5 Trackers',
      sku: '',
      sellPrice: '159',
      costPrice: '85',
      fittingMinutes: '90',
      qtyOnHand: '12',
      reorderPoint: '3',
      dailyCapacity: '4',
      installRequired: true,
    });
    setShowItemModal(true);
  };

  const openEditItemModal = (p: Product) => {
    setEditingProduct(p);
    setItemModalTab('GENERAL');
    setItemForm({
      name: p.name,
      summary: p.summary || '',
      itemType: p.itemType || 'GOODS',
      status: p.status || 'ACTIVE',
      unit: p.unit || 'pcs',
      brand: p.brand || 'ScorpionTrack',
      category: p.category || 'S5 Trackers',
      sku: p.sku || '',
      sellPrice: String(p.sellPrice ?? 0),
      costPrice: String(p.costPrice ?? 0),
      fittingMinutes: String(p.fittingMinutes ?? 90),
      qtyOnHand: String(p.qtyOnHand ?? (p.inStock ? 10 : 0)),
      reorderPoint: String(p.reorderPoint ?? 3),
      dailyCapacity: String(p.dailyCapacity ?? 4),
      installRequired: Boolean(p.installRequired),
    });
    setShowItemModal(true);
  };

  const handleSaveInventoryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: itemForm.name,
      summary: itemForm.summary,
      itemType: itemForm.itemType,
      status: itemForm.status,
      unit: itemForm.unit,
      brand: itemForm.brand,
      category: itemForm.category,
      sku: itemForm.sku || undefined,
      sellPrice: Number(itemForm.sellPrice || 0),
      costPrice: Number(itemForm.costPrice || 0),
      fittingMinutes: Number(itemForm.fittingMinutes || 90),
      qtyOnHand: Number(itemForm.qtyOnHand || 0),
      reorderPoint: Number(itemForm.reorderPoint || 3),
      dailyCapacity: Number(itemForm.dailyCapacity || 4),
      installRequired: itemForm.installRequired,
      inStock: Number(itemForm.qtyOnHand || 0) > 0,
    };
    if (editingProduct) {
      await apiFetch(`/products/${editingProduct.id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch('/products', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    setShowItemModal(false);
    await loadData();
  };

  const handleDeleteInventoryItem = async (id: string) => {
    await apiFetch(`/products/${id}`, { method: 'DELETE' });
    await loadData();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">VELTRACKERS Admin &amp; CRM</h1>
            <p className="text-xs text-slate-500">
              InvisiTrack Operations Platform • Sign in to continue
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-sm">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            {loginError && <p className="text-xs text-red-600">{loginError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 shadow-sm"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
            <span>Default: admin@onine.in / password</span>
            <Link href="/" className="text-blue-600 font-semibold hover:underline">
              ← Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { key: SimpleTab; label: string; icon: any }[] = [
    { key: 'quotations', label: 'Quotations & Inbox', icon: FileText },
    { key: 'crm', label: 'Customers & Leads', icon: Users },
    { key: 'orders', label: 'Orders & Installs', icon: ShoppingBag },
    { key: 'monitoring', label: 'Monitoring + Products', icon: Activity },
  ];

  const filteredQuotes = (crm?.quotations || []).filter(
    (q: any) => channelFilter === 'ALL' || q.channel === channelFilter,
  );
  const activeQuote =
    filteredQuotes.find((q: any) => q.id === selectedQuoteId) || filteredQuotes[0] || null;
  const activeThread = activeQuote
    ? (crm?.inboxThreads || []).find((t: any) => t.quoteId === activeQuote.id)
    : null;

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Dedicated SaaS Left Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 hidden md:flex flex-col justify-between shrink-0">
        <div className="p-5 space-y-6">
          <div className="flex items-center gap-2.5 text-white">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-base">VELTRACKERS</div>
              <div className="text-[11px] text-blue-400 font-semibold">Admin &amp; CRM</div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-800 space-y-1">
            <a
              href="http://localhost:4500/docs"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <BookOpen className="w-4 h-4" /> Scalar API Docs
            </a>
            <Link
              href="/"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <ExternalLink className="w-4 h-4" /> View Storefront
            </Link>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <div className="font-semibold text-white truncate">{user.name}</div>
            <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem('vlt_user');
              setUser(null);
            }}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Slim Admin Top Bar */}
        <header className="min-h-14 py-2 bg-white border-b border-slate-200 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="font-bold text-slate-900 text-sm sm:text-base truncate">
              {navItems.find((n) => n.key === activeTab)?.label}
            </h1>
            <span className="text-[10px] sm:text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
              {user.role}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem('vlt_user');
              setUser(null);
            }}
            className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>

          {/* Mobile Tab Switcher */}
          <div className="flex md:hidden w-full items-center gap-1.5 overflow-x-auto pb-1">
            {navItems.map((n) => (
              <button
                key={n.key}
                type="button"
                onClick={() => setActiveTab(n.key)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap ${
                  activeTab === n.key ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Cloudflare D1 + Hono Online
            </span>
          </div>
        </header>

        <main className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* KPI Strip */}
          {crm && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Quotes Ready', val: crm.kpis.quotationsReady, sub: 'Awaiting approval', tab: 'quotations' as SimpleTab },
                { label: 'Customers / Leads', val: `${crm.kpis.customers} / ${crm.kpis.enquiries}`, sub: `${crm.kpis.pendingFollowUps} follow-ups due`, tab: 'crm' as SimpleTab },
                { label: 'Orders / Installs', val: `${crm.kpis.orders} / ${crm.kpis.activeInstallations}`, sub: '3-day SLA active', tab: 'orders' as SimpleTab },
                { label: 'Fleet Trucks Online', val: crm.kpis.fleetTrucksOnline, sub: 'Live 5s GPS telemetry', tab: 'monitoring' as SimpleTab },
              ].map((k) => (
                <button
                  key={k.label}
                  type="button"
                  onClick={() => setActiveTab(k.tab)}
                  className="text-left bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-blue-300 transition-all"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {k.label}
                  </div>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{k.val}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{k.sub}</div>
                </button>
              ))}
            </div>
          )}

          {/* Tab 1: Hootsuite-Style Split-Pane Quotations & Omnichannel Inbox */}
          {crm && activeTab === 'quotations' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
              {/* Left Pane: Thread & Quote List */}
              <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col">
                <div className="p-3 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center gap-1.5">
                  {['ALL', 'WHATSAPP', 'EMAIL', 'INSTAGRAM', 'WEBSITE'].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setChannelFilter(ch)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        channelFilter === ch
                          ? 'bg-slate-900 text-white'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <div className="divide-y divide-slate-100 overflow-y-auto max-h-[440px]">
                  {filteredQuotes.map((q: any) => {
                    const isSelected = activeQuote?.id === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setSelectedQuoteId(q.id)}
                        className={`w-full text-left p-4 transition-colors hover:bg-slate-50 ${
                          isSelected ? 'bg-blue-50/70 border-l-4 border-l-blue-600' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-sm text-slate-900">{q.customerName}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              q.status === 'SENT'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {q.status}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-mono text-blue-600 font-semibold">
                            {q.id} • {q.channel}
                          </span>
                          <span className="font-bold text-slate-900">£{Number(q.total).toFixed(2)}</span>
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-1">{q.productName}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Pane: Active Conversation + Quote Action */}
              <div className="lg:col-span-7 flex flex-col justify-between p-5 bg-slate-50/40">
                {activeQuote ? (
                  <>
                    <div className="space-y-4">
                      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-mono text-blue-600 font-bold">
                            {activeQuote.id} • {activeQuote.channel} ({activeQuote.contactTarget})
                          </div>
                          <h3 className="font-bold text-slate-900 text-base">{activeQuote.customerName}</h3>
                          <p className="text-xs text-slate-500">
                            {activeQuote.productName} • Vehicle: <strong>{activeQuote.vehicleReg}</strong>
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-extrabold text-slate-900">
                            £{Number(activeQuote.total).toFixed(2)}
                          </div>
                          <div className="text-[11px] text-slate-400">inc VAT • Stripe / Klarna</div>
                        </div>
                      </div>

                      <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                        {(activeThread?.messages || []).map((m: any, idx: number) => (
                          <div
                            key={idx}
                            className={`p-3 rounded-xl text-xs max-w-[88%] ${
                              m.from === 'CUSTOMER'
                                ? 'bg-white border border-slate-200 text-slate-800'
                                : 'bg-blue-600 text-white ml-auto'
                            }`}
                          >
                            <div className="font-bold opacity-80 mb-0.5">
                              {m.from} • {m.time}
                            </div>
                            <div>{m.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-200">
                      {activeQuote.lastReplyText ? (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 inline mr-1.5" />
                          {activeQuote.lastReplyText}
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            value={replyDrafts[activeQuote.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts({ ...replyDrafts, [activeQuote.id]: e.target.value })
                            }
                            placeholder={`Write reply for ${activeQuote.channel} (or leave blank for PDF + Stripe link)`}
                            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleAcceptReply(activeQuote.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 whitespace-nowrap"
                          >
                            <Send className="w-3.5 h-3.5" /> Accept &amp; Reply ({activeQuote.channel})
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-slate-500 m-auto">Select a quotation to view and reply.</div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Customers, Enquiries & Follow-ups */}
          {crm && activeTab === 'crm' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                  Enquiries
                </div>
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-2.5">Lead</th>
                      <th className="px-5 py-2.5">Channel</th>
                      <th className="px-5 py-2.5">Product</th>
                      <th className="px-5 py-2.5">Reg</th>
                      <th className="px-5 py-2.5">Score</th>
                      <th className="px-5 py-2.5">Status</th>
                      <th className="px-5 py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {crm.enquiries.map((e: any) => (
                      <tr key={e.id}>
                        <td className="px-5 py-3 font-semibold text-slate-900">
                          {e.customerName}
                          {e.isOutOfStockRequest && (
                            <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">
                              OUT-OF-STOCK
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-xs font-semibold">{e.channel}</td>
                        <td className="px-5 py-3 text-xs">{e.productName}</td>
                        <td className="px-5 py-3 font-mono text-xs">{e.vehicleReg}</td>
                        <td className="px-5 py-3 font-bold text-emerald-600">{e.score}/100</td>
                        <td className="px-5 py-3 text-xs font-semibold">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              e.status === 'ACCEPTED'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {e.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          {e.status !== 'ACCEPTED' ? (
                            <button
                              type="button"
                              onClick={() => handleAcceptLead(e.id)}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                            >
                              Accept Lead
                            </button>
                          ) : (
                            <span className="text-xs text-emerald-600 font-semibold">Accepted</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
                  <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                    Customers
                  </div>
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-2.5">Name</th>
                        <th className="px-5 py-2.5">Contact</th>
                        <th className="px-5 py-2.5">Postcode</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {crm.customers.map((c: any) => (
                        <tr key={c.id}>
                          <td className="px-5 py-2.5 font-semibold">{c.name}</td>
                          <td className="px-5 py-2.5">{c.phone}</td>
                          <td className="px-5 py-2.5 font-mono">{c.postcode}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                  <div className="font-bold text-sm text-slate-900">Follow-ups</div>
                  {crm.followUps.map((f: any) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-2 text-xs border-b border-slate-100 pb-2.5"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">
                          {f.customerName} ({f.step})
                        </div>
                        <div className="text-slate-500">{f.note}</div>
                      </div>
                      {f.status !== 'DONE' ? (
                        <button
                          type="button"
                          onClick={() => handleFollowUpDone(f.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold"
                        >
                          Mark Done
                        </button>
                      ) : (
                        <span className="text-emerald-700 font-semibold">DONE</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Orders, Bookings, Installations, Invoices & Emails */}
          {crm && activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                  Orders &amp; Payments
                </div>
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-2.5">Order ID</th>
                      <th className="px-5 py-2.5">Customer</th>
                      <th className="px-5 py-2.5">Product</th>
                      <th className="px-5 py-2.5">Total</th>
                      <th className="px-5 py-2.5">Status</th>
                      <th className="px-5 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {crm.orders.map((o: any) => (
                      <tr key={o.id}>
                        <td className="px-5 py-3 font-mono font-bold text-blue-600">{o.id}</td>
                        <td className="px-5 py-3 font-semibold">{o.customerName}</td>
                        <td className="px-5 py-3 text-xs">{o.productName}</td>
                        <td className="px-5 py-3 font-bold">£{Number(o.total).toFixed(2)}</td>
                        <td className="px-5 py-3 text-xs font-semibold text-emerald-700">{o.status}</td>
                        <td className="px-5 py-3 text-right space-x-2">
                          {o.quoteId && o.status !== 'PAID' && (
                            <button
                              type="button"
                              onClick={() => handleConfirmPayment(o.quoteId)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              <CreditCard className="w-3.5 h-3.5" /> Confirm Paid
                            </button>
                          )}
                          {o.quoteId && (
                            <Link
                              href={`/quote/${o.quoteId}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                            >
                              Quote <ExternalLink className="w-3 h-3" />
                            </Link>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                  Installations &amp; Engineer Allocation (3-Day SLA)
                </div>
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-2.5">Job</th>
                      <th className="px-5 py-2.5">Customer &amp; Reg</th>
                      <th className="px-5 py-2.5">Product</th>
                      <th className="px-5 py-2.5">Installer</th>
                      <th className="px-5 py-2.5">Status</th>
                      <th className="px-5 py-2.5 text-right">Finish</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {crm.installations.map((j: any) => (
                      <tr key={j.id}>
                        <td className="px-5 py-3 font-mono font-bold text-blue-600">{j.id}</td>
                        <td className="px-5 py-3 text-xs">
                          <strong>{j.customerName}</strong> ({j.vehicleReg})
                          <div className="text-[11px] text-amber-700 font-semibold">SLA: {j.slaDue}</div>
                        </td>
                        <td className="px-5 py-3 text-xs">{j.productName}</td>
                        <td className="px-5 py-3">
                          <select
                            value={j.installer || ''}
                            onChange={(e) => handleAllocateInstaller(j.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white font-medium"
                          >
                            <option value="">Assign Engineer...</option>
                            {(crm.installers || []).map((inst: any) => (
                              <option key={inst.id} value={inst.name}>
                                {inst.name} ({inst.region})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-5 py-3">
                          <select
                            value={j.status}
                            onChange={(e) => handleJobStatus(j.id, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs bg-white font-semibold"
                          >
                            <option value="NEW">NEW</option>
                            <option value="ASSIGNED">ASSIGNED</option>
                            <option value="SCHEDULED">SCHEDULED</option>
                            <option value="IN_PROGRESS">IN_PROGRESS</option>
                            <option value="COMPLETE">COMPLETE</option>
                            <option value="CLOSED">CLOSED</option>
                          </select>
                        </td>
                        <td className="px-5 py-3 text-right">
                          {j.status !== 'COMPLETE' && j.status !== 'CLOSED' ? (
                            <button
                              type="button"
                              onClick={() => handleFinishInstallation(j.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Finish Job
                            </button>
                          ) : (
                            <span className="text-xs font-semibold text-emerald-700">Completed</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Invoices, Journey Emails & Feedback */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-600" /> VAT Invoices ({(crm.invoices || []).length})
                  </div>
                  <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                    {(crm.invoices || []).map((inv: any) => (
                      <div key={inv.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mono font-bold text-slate-900">{inv.id}</div>
                          <div className="text-slate-500">{inv.customerName} · £{Number(inv.total).toFixed(2)}</div>
                        </div>
                        <Link
                          href={`/invoice/${inv.id}`}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
                        >
                          View
                        </Link>
                      </div>
                    ))}
                    {(crm.invoices || []).length === 0 && (
                      <div className="text-slate-400 py-4">No invoices issued yet.</div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-600" /> Journey Emails ({(crm.emailLogs || []).length})
                  </div>
                  <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                    {(crm.emailLogs || []).map((em: any) => (
                      <div key={em.id} className="py-2.5 space-y-0.5">
                        <div className="font-semibold text-slate-900">{em.subject}</div>
                        <div className="text-slate-500">To: {em.recipientEmail} · {em.eventType}</div>
                      </div>
                    ))}
                    {(crm.emailLogs || []).length === 0 && (
                      <div className="text-slate-400 py-4">No customer journey emails logged yet.</div>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-sm">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500" /> Customer Feedback ({(crm.feedback || []).length})
                  </div>
                  <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto text-xs">
                    {(crm.feedback || []).map((fb: any) => (
                      <div key={fb.id} className="py-2.5 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-900">{fb.customerName}</span>
                          <span className="font-bold text-amber-600">{fb.rating}★</span>
                        </div>
                        <div className="text-slate-600">{fb.comment}</div>
                        {fb.socialChannel && (
                          <div className="text-[11px] text-blue-600 font-semibold">
                            Social Redirect: {fb.socialChannel}
                          </div>
                        )}
                      </div>
                    ))}
                    {(crm.feedback || []).length === 0 && (
                      <div className="text-slate-400 py-4">No feedback submitted yet.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Unified Monitoring + Inventory Console */}
          {activeTab === 'monitoring' && (
            <div className="space-y-6">
              <FleetLiveMap compact mode="live" />

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-slate-900 text-base">Items &amp; Services (Inventory Console)</h2>
                    <p className="text-xs text-slate-500">
                      Manage catalogue pricing, stock quantities &amp; daily fitting capacity — synced live to storefront.
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={invSearch}
                        onChange={(e) => {
                          setInvSearch(e.target.value);
                          setInvPage(1);
                        }}
                        placeholder="Search item or SKU..."
                        className="pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={openCreateItemModal}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" /> New Item
                    </button>
                  </div>
                </div>

                {(() => {
                  const filteredInv = products.filter((p) => {
                    if (!invSearch.trim()) return true;
                    const q = invSearch.toLowerCase();
                    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
                  });
                  const pageSize = 20;
                  const totalPages = Math.max(1, Math.ceil(filteredInv.length / pageSize));
                  const safePage = Math.min(invPage, totalPages);
                  const pagedInv = filteredInv.slice((safePage - 1) * pageSize, safePage * pageSize);

                  return (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 uppercase text-slate-500 border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3">Item / Service</th>
                              <th className="px-3 py-3">Type</th>
                              <th className="px-3 py-3">Duration</th>
                              <th className="px-3 py-3">RRP</th>
                              <th className="px-3 py-3">Stock</th>
                              <th className="px-3 py-3">Cap/Day</th>
                              <th className="px-3 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {pagedInv.map((p) => (
                              <tr key={p.id} className="hover:bg-slate-50/80">
                                <td className="px-4 py-2.5">
                                  <div className="font-semibold text-slate-900">{p.name}</div>
                                  <div className="font-mono text-[11px] text-slate-400">{p.sku} · {p.category}</div>
                                </td>
                                <td className="px-3 py-2.5">
                                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-semibold">
                                    {p.itemType || 'GOODS'}
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                                    {p.fittingMinutes || 90}m
                                  </span>
                                </td>
                                <td className="px-3 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                                  £{Number(p.sellPrice).toFixed(2)}
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStock(p.id)}
                                    className={`px-2 py-1 rounded-lg font-semibold ${
                                      p.inStock ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {p.availableQty ?? (p.inStock ? 10 : 0)}/{p.qtyOnHand ?? (p.inStock ? 10 : 0)} {p.unit || 'pcs'}
                                  </button>
                                </td>
                                <td className="px-3 py-2.5 font-semibold text-slate-700 whitespace-nowrap">
                                  {p.dailyCapacity ?? 4}/day
                                </td>
                                <td className="px-3 py-2.5">
                                  <span
                                    className={`px-2 py-0.5 rounded-full font-bold ${
                                      (p.status || 'ACTIVE') === 'ACTIVE'
                                        ? 'bg-emerald-50 text-emerald-700'
                                        : 'bg-slate-100 text-slate-500'
                                    }`}
                                  >
                                    {p.status || 'ACTIVE'}
                                  </span>
                                </td>
                                <td className="px-4 py-2.5 text-right whitespace-nowrap space-x-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditItemModal(p)}
                                    className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                                    title="Edit item"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteInventoryItem(p.id)}
                                    className="p-1.5 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-600"
                                    title="Delete item"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
                        <span>
                          Showing {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filteredInv.length)} of {filteredInv.length} items
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setInvPage((p) => Math.max(1, p - 1))}
                            className="px-3 py-1 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40"
                          >
                            Prev
                          </button>
                          <span className="font-semibold">
                            {safePage} / {totalPages}
                          </span>
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setInvPage((p) => Math.min(totalPages, p + 1))}
                            className="px-3 py-1 rounded-lg border border-slate-300 bg-white font-semibold disabled:opacity-40"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit Inventory Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  VELTRACKERS Inventory
                </span>
                <h3 className="font-bold text-slate-900 text-lg">
                  {editingProduct ? `Edit: ${editingProduct.name}` : 'New Inventory Item'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowItemModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-3 border-b border-slate-200 flex gap-4 text-xs font-semibold">
              {[
                { key: 'GENERAL', label: 'General' },
                { key: 'PRICING', label: 'Pricing & Stock' },
                { key: 'IDENT', label: 'Identification & Category' },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setItemModalTab(t.key as any)}
                  className={`pb-2.5 border-b-2 transition ${
                    itemModalTab === t.key
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSaveInventoryItem} className="p-6 space-y-4 text-sm">
              {itemModalTab === 'GENERAL' && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Item / Service Name *</label>
                    <input
                      required
                      value={itemForm.name}
                      onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                      placeholder="e.g. ScorpionTrack S5 VTS"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={itemForm.summary}
                      onChange={(e) => setItemForm({ ...itemForm, summary: e.target.value })}
                      placeholder="What is this tracker or fitting service?"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Type</label>
                      <select
                        value={itemForm.itemType}
                        onChange={(e) => setItemForm({ ...itemForm, itemType: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="GOODS">Goods</option>
                        <option value="SERVICE">Service</option>
                        <option value="BUNDLE">Bundle</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Status</label>
                      <select
                        value={itemForm.status}
                        onChange={(e) => setItemForm({ ...itemForm, status: e.target.value as any })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                      >
                        <option value="ACTIVE">Active</option>
                        <option value="DRAFT">Draft</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-medium text-slate-700 mb-1">Unit</label>
                      <input
                        value={itemForm.unit}
                        onChange={(e) => setItemForm({ ...itemForm, unit: e.target.value })}
                        placeholder="pcs"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>
                </div>
              )}

              {itemModalTab === 'PRICING' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Sell Price / RRP (£)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={itemForm.sellPrice}
                      onChange={(e) => setItemForm({ ...itemForm, sellPrice: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Cost Price (£)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={itemForm.costPrice}
                      onChange={(e) => setItemForm({ ...itemForm, costPrice: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Stock Qty On Hand</label>
                    <input
                      type="number"
                      value={itemForm.qtyOnHand}
                      onChange={(e) => setItemForm({ ...itemForm, qtyOnHand: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Reorder Point</label>
                    <input
                      type="number"
                      value={itemForm.reorderPoint}
                      onChange={(e) => setItemForm({ ...itemForm, reorderPoint: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Daily Fitting Capacity</label>
                    <input
                      type="number"
                      value={itemForm.dailyCapacity}
                      onChange={(e) => setItemForm({ ...itemForm, dailyCapacity: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Fitting Duration (mins)</label>
                    <input
                      type="number"
                      value={itemForm.fittingMinutes}
                      onChange={(e) => setItemForm({ ...itemForm, fittingMinutes: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                </div>
              )}

              {itemModalTab === 'IDENT' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">SKU</label>
                    <input
                      value={itemForm.sku}
                      onChange={(e) => setItemForm({ ...itemForm, sku: e.target.value })}
                      placeholder="Auto-generated if blank"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Brand</label>
                    <input
                      value={itemForm.brand}
                      onChange={(e) => setItemForm({ ...itemForm, brand: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">Category</label>
                    <input
                      value={itemForm.category}
                      onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300"
                    />
                  </div>
                  <div className="flex items-center pt-6">
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={itemForm.installRequired}
                        onChange={(e) => setItemForm({ ...itemForm, installRequired: e.target.checked })}
                      />
                      Requires Engineer Installation
                    </label>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                >
                  {editingProduct ? 'Save Changes' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
