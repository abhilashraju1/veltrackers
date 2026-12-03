'use client';

import { useEffect, useState } from 'react';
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
  Pencil,
  Trash2,
  Search,
  X,
  CreditCard,
  Mail,
  Star,
  Package,
  Eye,
  EyeOff,
  Truck,
  CalendarCheck,
} from 'lucide-react';
import { apiFetch, Product, WEB_BASE } from '@/lib/api';
import { FleetLiveMap } from '@/components/FleetLiveMap';

type SimpleTab = 'quotations' | 'crm' | 'orders' | 'inventory' | 'fleet';

export default function AdminPortalPage() {
  const [user, setUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState<SimpleTab>('quotations');

  const [crm, setCrm] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
  const [channelFilter, setChannelFilter] = useState<string>('ALL');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileShowDetail, setMobileShowDetail] = useState(false);

  // Inventory Console state
  const [invSearch, setInvSearch] = useState('');
  const [invFilter, setInvFilter] = useState<'ALL' | 'ACTIVE' | 'DRAFT' | 'LOW_STOCK' | 'OUT_OF_STOCK'>('ALL');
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
    imageUrl: '',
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
      const [health, overview, prodRes] = await Promise.all([
        apiFetch<{ status: string }>('/health'),
        apiFetch<any>('/crm/overview'),
        apiFetch<{ items: Product[] }>('/products?includeDraft=true'),
      ]);
      setApiOnline(health.status === 'ok');
      setCrm(overview);
      setProducts(prodRes.items);
      if (!selectedQuoteId && overview.quotations?.length > 0) {
        setSelectedQuoteId(overview.quotations[0].id);
      }
    } catch {
      setApiOnline(false);
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = sessionStorage.getItem('vlt_user');
    const token = sessionStorage.getItem('vlt_token');
    if (saved && token) setUser(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (user) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    try {
      const res = await apiFetch<{ token: string; user: { name: string; email: string; role: string } }>(
        '/auth/login',
        { method: 'POST', body: JSON.stringify({ email, password }) },
      );
      sessionStorage.setItem('vlt_token', res.token);
      sessionStorage.setItem('vlt_user', JSON.stringify(res.user));
      setUser(res.user);
    } catch {
      setLoginError('Invalid credentials. Use admin@onine.in / password.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('vlt_token');
    sessionStorage.removeItem('vlt_user');
    setUser(null);
    setCrm(null);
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
      imageUrl: '',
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
      imageUrl: p.imageUrl || '',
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
      imageUrl: itemForm.imageUrl.trim() || undefined,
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
      <div className="min-h-screen bg-slate-950 grid grid-cols-1 lg:grid-cols-12">
        {/* Left Brand Showcase */}
        <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 text-white p-12 flex-col justify-between border-r border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="font-extrabold text-xl tracking-tight">VELTRACKERS</div>
              <div className="text-xs text-blue-300">InvisiTrack UK Operations</div>
            </div>
          </div>

          <div className="space-y-6 max-w-md">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-400/20 text-blue-300 text-xs font-semibold">
              Staff &amp; Operations Console
            </span>
            <h1 className="text-3xl font-extrabold leading-tight">
              Inventory, Bookings &amp; Live Fleet Control in One Place.
            </h1>
            <div className="space-y-3.5 pt-2 text-sm text-slate-300">
              <div className="flex items-center gap-3">
                <Package className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Live catalogue pricing, stock &amp; daily capacity synced to storefront</span>
              </div>
              <div className="flex items-center gap-3">
                <CalendarCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Lead accept, engineer allocation, 3-day SLA &amp; VAT invoicing</span>
              </div>
              <div className="flex items-center gap-3">
                <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>10-truck UK haulage GPS telemetry &amp; route history</span>
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            Bradford BD9 • Thatcham S5/S7 &amp; Ghost-II Authorised
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-6 bg-slate-50 flex items-center justify-center p-6 sm:p-10">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xl max-w-md w-full p-8 space-y-6">
            <div className="space-y-1.5">
              <div className="lg:hidden flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <span className="font-extrabold text-slate-900 text-lg">VELTRACKERS</span>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 uppercase tracking-wider">
                <Lock className="w-3.5 h-3.5" /> Admin Sign In
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Welcome back</h2>
              <p className="text-xs text-slate-500">
                Sign in with your VELTRACKERS staff account to access CRM &amp; Inventory.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Staff Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@veltrackers.co.uk"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
              >
                {signingIn ? 'Signing In...' : 'Sign In to Admin Portal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const quotes = crm?.quotations || [];
  const gs = globalSearch.trim().toLowerCase();
  const filteredQuotes = (
    channelFilter === 'ALL' ? quotes : quotes.filter((q: any) => q.channel === channelFilter)
  ).filter((q: any) =>
    !gs ||
    q.id?.toLowerCase().includes(gs) ||
    q.customerName?.toLowerCase().includes(gs) ||
    q.vehicleReg?.toLowerCase().includes(gs) ||
    q.productName?.toLowerCase().includes(gs),
  );
  const activeQuote =
    filteredQuotes.find((q: any) => q.id === selectedQuoteId) || filteredQuotes[0] || null;

  const channelPill = (ch: string) => {
    switch (ch) {
      case 'WHATSAPP':
        return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20';
      case 'INSTAGRAM':
        return 'bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-600/20';
      case 'EMAIL':
        return 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20';
      case 'WEBSITE':
        return 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-600/20';
      default:
        return 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-600/15';
    }
  };

  const statusPill = (st: string) => {
    if (['PAID', 'COMPLETE', 'COMPLETED', 'ACCEPTED', 'ACTIVE', 'DONE'].includes(st)) {
      return 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20';
    }
    if (['SENT', 'ASSIGNED', 'SCHEDULED', 'IN_PROGRESS', 'BOOKED'].includes(st)) {
      return 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20';
    }
    if (['READY', 'NEW', 'PENDING_PAYMENT', 'DRAFT'].includes(st)) {
      return 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20';
    }
    return 'bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-500/20';
  };

  const getInitials = (name: string) =>
    (name || 'VT')
      .split(' ')
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || '')
      .join('');

  const navItems: Array<{ key: SimpleTab; label: string; shortLabel: string; icon: any; count?: number }> = [
    { key: 'quotations', label: 'Quotations & Inbox', shortLabel: 'Inbox', icon: FileText, count: quotes.length },
    { key: 'crm', label: 'CRM & Leads', shortLabel: 'Leads', icon: Users, count: crm?.enquiries?.length },
    { key: 'orders', label: 'Orders, Installs & Invoices', shortLabel: 'Orders', icon: ShoppingBag, count: crm?.installations?.length },
    { key: 'inventory', label: 'Inventory', shortLabel: 'Stock', icon: Package, count: products.length },
    { key: 'fleet', label: 'Live Fleet', shortLabel: 'Fleet', icon: Activity, count: crm?.kpis?.fleetTrucksOnline },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* SaaS Sticky Left Rail */}
      <aside className="hidden md:flex w-64 h-screen sticky top-0 bg-slate-900 text-slate-300 flex-col shrink-0 border-r border-slate-800">
        <div className="p-5 border-b border-slate-800 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-white text-sm tracking-tight">VELTRACKERS</div>
            <div className="text-[11px] text-slate-400">Admin &amp; CRM Portal</div>
          </div>
        </div>

        <nav className="p-3 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                      isActive ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-4 mt-4 border-t border-slate-800">
            <a
              href={WEB_BASE}
              target="_blank"
              rel="noreferrer"
              className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open Public Storefront
            </a>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="text-xs">
            <div className="font-semibold text-white truncate">{user.name}</div>
            <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="font-bold text-slate-900 text-sm sm:text-base truncate">
              {navItems.find((n) => n.key === activeTab)?.label}
            </h1>
            <span className="hidden sm:inline-block text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
              {user.role}
            </span>
          </div>

          <div className="flex-1 max-w-xs hidden sm:block">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Quick filter quotes, reg, customer..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold ${
                apiOnline === false
                  ? 'bg-red-50 text-red-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  apiOnline === false ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'
                }`}
              />
              <span className="hidden sm:inline">{apiOnline === false ? 'API Offline' : 'API Online'}</span>
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 shrink-0"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 pb-24 md:pb-6 space-y-6 flex-1 overflow-y-auto">
          {crm && (
            <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950 text-white p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                  VELTRACKERS Operations Command
                </div>
                <h2 className="text-lg sm:text-xl font-extrabold mt-0.5">
                  Welcome back, {user.name}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {crm.kpis.quotationsReady} quote(s) awaiting approval · {crm.kpis.activeInstallations} active installation(s) · {products.length} catalogue items
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('quotations')}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold border border-white/15 transition"
                >
                  Review Quotes ({crm.kpis.quotationsReady})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('orders')}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold border border-white/15 transition"
                >
                  Assign Engineers
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveTab('inventory'); openCreateItemModal(); }}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold shadow-sm transition"
                >
                  + Add Inventory Item
                </button>
              </div>
            </div>
          )}

          {crm && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {[
                { label: 'Quotes Ready', val: crm.kpis.quotationsReady, sub: 'Awaiting approval', tab: 'quotations' as SimpleTab, icon: FileText, tint: 'bg-blue-50 text-blue-600' },
                { label: 'Customers / Leads', val: `${crm.kpis.customers} / ${crm.kpis.enquiries}`, sub: `${crm.kpis.pendingFollowUps} follow-ups due`, tab: 'crm' as SimpleTab, icon: Users, tint: 'bg-indigo-50 text-indigo-600' },
                { label: 'Orders / Installs', val: `${crm.kpis.orders} / ${crm.kpis.activeInstallations}`, sub: '3-day SLA active', tab: 'orders' as SimpleTab, icon: ShoppingBag, tint: 'bg-emerald-50 text-emerald-600' },
                { label: 'Fleet Trucks Online', val: crm.kpis.fleetTrucksOnline, sub: 'Live GPS telemetry', tab: 'fleet' as SimpleTab, icon: Activity, tint: 'bg-amber-50 text-amber-600' },
              ].map((k) => {
                const KIcon = k.icon;
                return (
                <button
                  key={k.label}
                  type="button"
                  onClick={() => setActiveTab(k.tab)}
                  className="text-left bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:border-blue-300 hover:shadow transition-all flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 truncate">
                      {k.label}
                    </div>
                    <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1 tabular-nums">{k.val}</div>
                    <div className="text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate">{k.sub}</div>
                  </div>
                  <div className={`w-9 h-9 rounded-xl ${k.tint} flex items-center justify-center shrink-0`}>
                    <KIcon className="w-4 h-4" />
                  </div>
                </button>
                );
              })}
            </div>
          )}

          {/* Tab 1: Quotations & Omnichannel Inbox */}
          {crm && activeTab === 'quotations' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[500px]">
              <div className={`lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-200 flex-col ${mobileShowDetail ? 'hidden lg:flex' : 'flex'}`}>
                <div className="p-3 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center gap-1.5">
                  {['ALL', 'WHATSAPP', 'EMAIL', 'INSTAGRAM', 'WEBSITE'].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setChannelFilter(ch)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                        channelFilter === ch
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
                <div className="divide-y divide-slate-100 overflow-y-auto max-h-[460px]">
                  {filteredQuotes.map((q: any) => {
                    const isSelected = activeQuote?.id === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setSelectedQuoteId(q.id);
                          setMobileShowDetail(true);
                        }}
                        className={`w-full text-left p-4 transition-colors hover:bg-slate-50 ${
                          isSelected ? 'bg-blue-50/70 border-l-4 border-l-blue-600' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-blue-600">{q.id}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${channelPill(q.channel)}`}>
                            {q.channel}
                          </span>
                        </div>
                        <div className="font-bold text-slate-900 text-sm mt-1.5 flex items-center gap-2 flex-wrap">
                          <span>{q.customerName}</span>
                          {q.vehicleReg && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                              {q.vehicleReg}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 truncate mt-0.5">{q.productName}</div>
                        <div className="flex items-center justify-between mt-2 text-xs">
                          <span className="font-bold text-slate-900 tabular-nums">£{Number(q.total).toFixed(2)}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusPill(q.status)}`}>
                            {q.status}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                  {filteredQuotes.length === 0 && (
                    <div className="p-8 text-center text-xs text-slate-400">No quotations match your filter.</div>
                  )}
                </div>
              </div>

              <div className={`lg:col-span-7 p-4 sm:p-6 flex-col justify-between bg-slate-50/40 ${mobileShowDetail ? 'flex' : 'hidden lg:flex'}`}>
                {activeQuote ? (
                  <div className="space-y-5">
                    <button
                      type="button"
                      onClick={() => setMobileShowDetail(false)}
                      className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
                    >
                      ← Back to Inbox
                    </button>
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(activeQuote.customerName)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono text-blue-600 font-bold">{activeQuote.id}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${channelPill(activeQuote.channel)}`}>
                              {activeQuote.channel}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusPill(activeQuote.status)}`}>
                              {activeQuote.status}
                            </span>
                          </div>
                          <h2 className="text-lg font-extrabold text-slate-900 mt-1">
                            {activeQuote.customerName}
                          </h2>
                          <p className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                            <span>{activeQuote.contactTarget}</span>
                            {activeQuote.vehicleReg && (
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                                {activeQuote.vehicleReg}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-extrabold text-slate-900 tabular-nums">
                          £{Number(activeQuote.total).toFixed(2)}
                        </div>
                        <div className="text-[11px] text-slate-500">inc 20% UK VAT</div>
                      </div>
                    </div>

                    <div className="bg-white rounded-xl border border-slate-200 p-4 text-sm space-y-2">
                      <div className="text-[11px] uppercase font-bold text-slate-400">Quoted Hardware / Package</div>
                      <div className="font-semibold text-slate-900">{activeQuote.productName}</div>
                      {activeQuote.replyLog ? (
                        <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                          <strong>Sent via {activeQuote.channel}:</strong> {activeQuote.replyLog}
                        </div>
                      ) : (
                        <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                          Awaiting staff approval &amp; dispatch on <strong>{activeQuote.channel}</strong>.
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold uppercase text-slate-500">
                          Accept &amp; Reply to {activeQuote.channel}
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { label: '+ Confirm 09:00 slot', text: `Hi ${activeQuote.customerName}, we have confirmed your 09:00 mobile fitting slot for ${activeQuote.productName}.` },
                            { label: '+ Payment link', text: `Hi ${activeQuote.customerName}, your quote ${activeQuote.id} (£${Number(activeQuote.total).toFixed(2)}) is ready. Pay online to lock your slot.` },
                          ].map((tpl) => (
                            <button
                              key={tpl.label}
                              type="button"
                              onClick={() => setReplyDrafts({ ...replyDrafts, [activeQuote.id]: tpl.text })}
                              className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-medium text-slate-600 hover:border-blue-400 hover:text-blue-600"
                            >
                              {tpl.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea
                        rows={3}
                        value={replyDrafts[activeQuote.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts({ ...replyDrafts, [activeQuote.id]: e.target.value })
                        }
                        placeholder={`Reply to ${activeQuote.customerName} on ${activeQuote.channel} with fitting slot & payment link...`}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <a
                          href={`${WEB_BASE}/quote/${activeQuote.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                        >
                          Open Customer Quote Page <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleAcceptReply(activeQuote.id)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm"
                        >
                          <Send className="w-3.5 h-3.5" /> Accept &amp; Send via {activeQuote.channel}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-slate-500 m-auto">Select a quotation to view and reply.</div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Customers, Enquiries & Follow-ups */}
          {crm && activeTab === 'crm' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                  Enquiries
                </div>
                {/* Mobile Card List */}
                <div className="md:hidden divide-y divide-slate-100">
                  {crm.enquiries.map((e: any) => (
                    <div key={e.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{e.customerName}</div>
                          <div className="text-xs text-slate-500">{e.productName}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusPill(e.status)}`}>
                          {e.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${channelPill(e.channel)}`}>
                            {e.channel}
                          </span>
                          {e.vehicleReg && (
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                              {e.vehicleReg}
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-emerald-600">{e.score}/100</span>
                      </div>
                      {e.status !== 'ACCEPTED' && (
                        <button
                          type="button"
                          onClick={() => handleAcceptLead(e.id)}
                          className="w-full py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
                        >
                          Accept Lead
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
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

          {/* Tab 3: Orders, Installations, Invoices & Emails */}
          {crm && activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                  Orders &amp; Payments
                </div>
                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {crm.orders.map((o: any) => (
                    <div key={o.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-xs font-bold text-blue-600">{o.id}</div>
                          <div className="font-bold text-slate-900 text-sm">{o.customerName}</div>
                          <div className="text-xs text-slate-500">{o.productName}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-extrabold text-slate-900 text-sm tabular-nums">£{Number(o.total).toFixed(2)}</div>
                          <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusPill(o.status)}`}>
                            {o.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {o.quoteId && o.status !== 'PAID' && (
                          <button
                            type="button"
                            onClick={() => handleConfirmPayment(o.quoteId)}
                            className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                          >
                            <CreditCard className="w-3.5 h-3.5" /> Confirm Paid
                          </button>
                        )}
                        {o.quoteId && (
                          <a
                            href={`${WEB_BASE}/quote/${o.quoteId}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
                          >
                            Quote <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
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
                            <a
                              href={`${WEB_BASE}/quote/${o.quoteId}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                            >
                              Quote <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-900">
                  Installations &amp; Engineer Allocation (3-Day SLA)
                </div>
                {/* Mobile Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {crm.installations.map((j: any) => (
                    <div key={j.id} className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-blue-600">{j.id}</span>
                            {j.vehicleReg && (
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold">
                                {j.vehicleReg}
                              </span>
                            )}
                          </div>
                          <div className="font-bold text-slate-900 text-sm mt-0.5">{j.customerName}</div>
                          <div className="text-xs text-slate-500">{j.productName}</div>
                          <div className="text-[11px] text-amber-700 font-semibold mt-0.5">SLA: {j.slaDue}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${statusPill(j.status)}`}>
                          {j.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={j.installer || ''}
                          onChange={(e) => handleAllocateInstaller(j.id, e.target.value)}
                          className="px-2.5 py-2 rounded-xl border border-slate-300 text-xs bg-white font-medium"
                        >
                          <option value="">Assign Engineer...</option>
                          {(crm.installers || []).map((inst: any) => (
                            <option key={inst.id} value={inst.name}>
                              {inst.name}
                            </option>
                          ))}
                        </select>
                        {j.status !== 'COMPLETE' && j.status !== 'CLOSED' ? (
                          <button
                            type="button"
                            onClick={() => handleFinishInstallation(j.id)}
                            className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Finish Job
                          </button>
                        ) : (
                          <div className="inline-flex items-center justify-center text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-xl">
                            Completed
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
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
              </div>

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
                        <a
                          href={`${WEB_BASE}/invoice/${inv.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
                        >
                          View
                        </a>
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

          {/* Tab 4: Inventory Console */}
          {activeTab === 'inventory' && (() => {
            const filteredInv = products.filter((p) => {
              const q = invSearch.trim().toLowerCase();
              const matchesSearch =
                !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
              if (!matchesSearch) return false;
              const avail = p.availableQty ?? (p.inStock ? 10 : 0);
              const reorder = p.reorderPoint ?? 3;
              if (invFilter === 'ACTIVE') return (p.status || 'ACTIVE') === 'ACTIVE';
              if (invFilter === 'DRAFT') return p.status === 'DRAFT';
              if (invFilter === 'LOW_STOCK') return avail > 0 && avail <= reorder;
              if (invFilter === 'OUT_OF_STOCK') return !p.inStock || avail <= 0;
              return true;
            });
            const pageSize = 20;
            const totalPages = Math.max(1, Math.ceil(filteredInv.length / pageSize));
            const safePage = Math.min(invPage, totalPages);
            const pagedInv = filteredInv.slice((safePage - 1) * pageSize, safePage * pageSize);

            return (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-bold text-slate-900 text-base">Items &amp; Services (Inventory Console)</h2>
                      <p className="text-xs text-slate-500">
                        Manage catalogue pricing, stock quantities &amp; daily fitting capacity — synced live to storefront.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          value={invSearch}
                          onChange={(e) => { setInvSearch(e.target.value); setInvPage(1); }}
                          placeholder="Search item, SKU, category..."
                          className="w-56 pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={openCreateItemModal}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-sm whitespace-nowrap shrink-0"
                      >
                        <Plus className="w-4 h-4" /> New Item
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {[
                        { key: 'ALL', label: `All (${products.length})` },
                        { key: 'ACTIVE', label: 'Active' },
                        { key: 'DRAFT', label: 'Drafts' },
                        { key: 'LOW_STOCK', label: 'Low Stock' },
                        { key: 'OUT_OF_STOCK', label: 'Out of Stock' },
                      ].map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => { setInvFilter(f.key as any); setInvPage(1); }}
                          className={`px-3 py-1 rounded-lg font-semibold transition ${
                            invFilter === f.key
                              ? 'bg-slate-900 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">
                      Showing {pagedInv.length} of {filteredInv.length} item(s)
                    </span>
                  </div>
                </div>

                {/* Mobile Inventory Cards */}
                <div className="md:hidden divide-y divide-slate-100">
                  {pagedInv.map((p) => (
                    <div key={p.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 text-sm truncate">{p.name}</div>
                          <div className="font-mono text-[11px] text-slate-400">{p.sku} · {p.category}</div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${statusPill(p.status || 'ACTIVE')}`}>
                          {p.status || 'ACTIVE'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-extrabold text-slate-900 tabular-nums">£{Number(p.sellPrice).toFixed(2)}</span>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                            {p.fittingMinutes || 90}m
                          </span>
                          <button
                            type="button"
                            onClick={() => handleToggleStock(p.id)}
                            className={`px-2 py-0.5 rounded-lg font-semibold ${
                              p.inStock ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {p.availableQty ?? (p.inStock ? 10 : 0)}/{p.qtyOnHand ?? (p.inStock ? 10 : 0)} {p.unit || 'pcs'}
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => openEditItemModal(p)}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteInventoryItem(p.id)}
                          className="px-4 inline-flex items-center justify-center gap-1 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Desktop Inventory Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 uppercase text-slate-500 border-b border-slate-200">
                      <tr>
                        <th className="px-3.5 py-2.5">Item / Service</th>
                        <th className="px-3 py-2.5">Type</th>
                        <th className="px-3 py-2.5">Duration</th>
                        <th className="px-3 py-2.5">RRP</th>
                        <th className="px-3 py-2.5">Stock</th>
                        <th className="px-3 py-2.5">Capacity</th>
                        <th className="px-3 py-2.5">Status</th>
                        <th className="px-3.5 py-2.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pagedInv.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/80">
                            <td className="px-3.5 py-2.5">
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
                                {p.fittingMinutes || 90} mins
                              </span>
                            </td>
                            <td className="px-3 py-2.5 font-bold text-slate-900 whitespace-nowrap">£{Number(p.sellPrice).toFixed(2)}</td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleStock(p.id)}
                                className={`px-2 py-1 rounded-lg font-semibold ${
                                  p.inStock ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {p.availableQty ?? (p.inStock ? 10 : 0)} / {p.qtyOnHand ?? (p.inStock ? 10 : 0)} {p.unit || 'pcs'}
                              </button>
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-slate-700 whitespace-nowrap">
                              {p.dailyCapacity ?? 4} / day
                            </td>
                            <td className="px-3 py-2.5 whitespace-nowrap">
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
                            <td className="px-3.5 py-2.5 text-right space-x-1 whitespace-nowrap">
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

                {totalPages > 1 && (
                  <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
                    <span className="text-slate-500">
                      Page {safePage} of {totalPages}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setInvPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 disabled:opacity-40"
                      >
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setInvPage((p) => Math.min(totalPages, p + 1))}
                        className="px-3 py-1 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            );
          })()}

          {/* Tab 5: Live Fleet Telemetry */}
          {activeTab === 'fleet' && (
            <div className="space-y-6">
              <FleetLiveMap compact mode="live" />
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
                  <div className="col-span-2">
                    <label className="block font-medium text-slate-700 mb-1">Image URL (Optional)</label>
                    <input
                      value={itemForm.imageUrl}
                      onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
                      placeholder="/images/products/magnetic-pod.png or https://..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono text-xs"
                    />
                  </div>
                  <div className="flex items-center pt-2 col-span-2">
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
      {/* Mobile Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 grid grid-cols-5 h-16 px-1">
        {navItems.map((n) => {
          const Icon = n.icon;
          const isActive = activeTab === n.key;
          return (
            <button
              key={n.key}
              type="button"
              onClick={() => setActiveTab(n.key)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition-colors ${
                isActive ? 'text-blue-600' : 'text-slate-500'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className="truncate max-w-[64px]">{n.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
