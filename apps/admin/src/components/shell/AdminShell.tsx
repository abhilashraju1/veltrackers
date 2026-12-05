'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { AdminSection, StaffUser, canAccessSection } from '@/lib/types';

interface NavItem {
  key: AdminSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [{ key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Sales & Customers',
    items: [
      { key: 'enquiries', label: 'Enquiries', icon: MessageSquare },
      { key: 'quotations', label: 'Quotations', icon: FileText },
      { key: 'customers', label: 'Customers', icon: Users },
      { key: 'follow-ups', label: 'Follow-ups', icon: Clock },
      { key: 'bookings', label: 'Bookings', icon: CalendarCheck },
      { key: 'orders', label: 'Orders', icon: ShoppingBag },
    ],
  },
  {
    title: 'Finance',
    items: [
      { key: 'payments', label: 'Payments', icon: CreditCard },
      { key: 'invoices', label: 'Invoices', icon: FileText },
    ],
  },
  {
    title: 'Operations',
    items: [
      { key: 'inventory', label: 'Inventory', icon: Package },
      { key: 'installations', label: 'Installations', icon: Truck },
      { key: 'fleet', label: 'Fleet', icon: Activity },
    ],
  },
  {
    title: 'Customer Experience',
    items: [
      { key: 'notifications', label: 'Notifications', icon: Mail },
      { key: 'feedback', label: 'Feedback', icon: Star },
    ],
  },
];

export function AdminShell({
  user,
  activeSection,
  onSelectSection,
  onSignOut,
  onRefresh,
  lastUpdated,
  refreshing,
  apiOnline,
  children,
}: {
  user: StaffUser;
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onSignOut: () => void;
  onRefresh: () => void;
  lastUpdated: string | null;
  refreshing: boolean;
  apiOnline: boolean | null;
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const permittedGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => canAccessSection(user.role, item.key)),
  })).filter((group) => group.items.length > 0);

  const renderNavItems = (isMobile: boolean) => (
    <nav aria-label="Primary administration navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {permittedGroups.map((group) => (
        <div key={group.title}>
          {(!sidebarCollapsed || isMobile) && (
            <div className="px-2.5 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.title}
            </div>
          )}
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              return (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection(item.key);
                      if (isMobile) setMobileMenuOpen(false);
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    title={sidebarCollapsed && !isMobile ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600 ${
                      isActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0B1220]'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                    {(!sidebarCollapsed || isMobile) && <span className="truncate">{item.label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-slate-200 shrink-0 transition-all duration-150 lg:sticky lg:top-0 lg:h-screen ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div
          className={`h-14 border-b border-slate-200 flex items-center ${
            sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
          }`}
        >
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-md bg-[#0B1220] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="leading-tight truncate">
                <div className="text-sm font-bold text-[#0B1220] tracking-tight">VELTRACKERS</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-wider">Admin &amp; CRM</div>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {renderNavItems(false)}

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-slate-200">
            <div className="px-2 py-1.5 rounded-md bg-slate-50 border border-slate-200">
              <div className="text-xs font-semibold text-[#0B1220] truncate">{user.name}</div>
              <div className="text-[11px] text-slate-500 font-mono truncate">{user.role}</div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
          <div className="relative z-10 w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col">
            <div className="h-14 px-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-[#0B1220] text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="text-sm font-bold text-[#0B1220]">VELTRACKERS</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavItems(true)}
            <div className="p-3 border-t border-slate-200">
              <div className="px-2 py-1.5 mb-2 rounded-md bg-slate-50 border border-slate-200">
                <div className="text-xs font-semibold text-[#0B1220]">{user.name}</div>
                <div className="text-[11px] text-slate-500 font-mono">{user.role}</div>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-red-700 bg-red-50 hover:bg-red-100"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-medium ${
                  apiOnline === true
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : apiOnline === false
                    ? 'bg-red-50 text-red-800 border-red-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    apiOnline === true ? 'bg-emerald-600' : apiOnline === false ? 'bg-red-600' : 'bg-slate-400'
                  }`}
                />
                {apiOnline === true ? 'API Connected' : apiOnline === false ? 'API Offline' : 'Connecting'}
              </span>
              {lastUpdated && (
                <span className="hidden sm:inline text-slate-500 font-mono">Updated {lastUpdated}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className="text-xs font-medium text-slate-800">{user.name}</span>
              <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                {user.role}
              </span>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
