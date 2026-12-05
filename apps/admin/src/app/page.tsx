'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { apiFetch, Product } from '@/lib/api';
import {
  AdminSection,
  CrmOverview,
  StaffUser,
  canAccessSection,
  isCrmRole,
  isInstallerRole,
} from '@/lib/types';
import { AdminLoginView } from '@/components/auth/AdminLoginView';
import { AdminShell } from '@/components/shell/AdminShell';
import { ErrorBanner, LoadingSkeleton } from '@/components/ui/AdminUI';
import { DashboardModule } from '@/components/modules/DashboardModule';
import { EnquiriesModule, QuotationsModule } from '@/components/modules/EnquiriesQuotationsModule';

const CustomersModule = dynamic(
  () => import('@/components/modules/CustomersFollowUpsModule').then((m) => m.CustomersModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const FollowUpsModule = dynamic(
  () => import('@/components/modules/CustomersFollowUpsModule').then((m) => m.FollowUpsModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const BookingsModule = dynamic(
  () => import('@/components/modules/BookingsOrdersFinanceModule').then((m) => m.BookingsModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const OrdersModule = dynamic(
  () => import('@/components/modules/BookingsOrdersFinanceModule').then((m) => m.OrdersModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const PaymentsModule = dynamic(
  () => import('@/components/modules/BookingsOrdersFinanceModule').then((m) => m.PaymentsModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const InvoicesModule = dynamic(
  () => import('@/components/modules/BookingsOrdersFinanceModule').then((m) => m.InvoicesModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const NotificationsModule = dynamic(
  () => import('@/components/modules/BookingsOrdersFinanceModule').then((m) => m.NotificationsModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const FeedbackModule = dynamic(
  () => import('@/components/modules/BookingsOrdersFinanceModule').then((m) => m.FeedbackModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const InventoryModule = dynamic(
  () => import('@/components/inventory/InventoryModule').then((m) => m.InventoryModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const InstallationsAdminModule = dynamic(
  () => import('@/components/installations/InstallationsAdminModule').then((m) => m.InstallationsAdminModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const InstallerWorkspaceModule = dynamic(
  () => import('@/components/installations/InstallerWorkspaceModule').then((m) => m.InstallerWorkspaceModule),
  { loading: () => <LoadingSkeleton rows={6} /> },
);
const FleetControlCentre = dynamic(
  () => import('@/components/fleet/FleetControlCentre').then((m) => m.FleetControlCentre),
  { ssr: false, loading: () => <LoadingSkeleton rows={6} /> },
);

export default function AdminPortalPage() {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [sectionStatusFilter, setSectionStatusFilter] = useState<string | undefined>(undefined);

  const [crm, setCrm] = useState<CrmOverview | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const loadData = useCallback(async (currentUser: StaffUser) => {
    setLoading(true);
    setLoadError('');
    try {
      const healthPromise = apiFetch<{ status: string }>('/health');
      const overviewPromise = apiFetch<CrmOverview>('/crm/overview');
      const productsPromise = isCrmRole(currentUser.role)
        ? apiFetch<{ items: Product[] }>('/products?includeDraft=true')
        : Promise.resolve({ items: [] as Product[] });

      const [health, overview, prodRes] = await Promise.all([
        healthPromise,
        overviewPromise,
        productsPromise,
      ]);
      setApiOnline(health.status === 'ok');
      setCrm(overview);
      setProducts(prodRes.items || []);
      setLastUpdated(
        new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      );
    } catch (err: any) {
      if (err?.status === 401) {
        sessionStorage.removeItem('vlt_token');
        sessionStorage.removeItem('vlt_user');
        setUser(null);
        setCrm(null);
        setProducts([]);
        setLoginError('Your session has expired or is invalid. Please sign in again.');
        return;
      }
      setApiOnline(false);
      setLoadError(err?.message || 'Failed to load administration data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const saved = sessionStorage.getItem('vlt_user');
    const token = sessionStorage.getItem('vlt_token');
    if (saved && token) {
      try {
        const parsed = JSON.parse(saved) as StaffUser;
        setUser(parsed);
        if (isInstallerRole(parsed.role)) {
          setActiveSection('installations');
        }
      } catch {
        sessionStorage.removeItem('vlt_token');
        sessionStorage.removeItem('vlt_user');
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      if (isInstallerRole(user.role)) {
        setActiveSection('installations');
      }
      loadData(user);
    }
  }, [user, loadData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    try {
      const res = await apiFetch<{ token: string; user: StaffUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      sessionStorage.setItem('vlt_token', res.token);
      sessionStorage.setItem('vlt_user', JSON.stringify(res.user));
      setPassword('');
      setActiveSection(isInstallerRole(res.user.role) ? 'installations' : 'dashboard');
      setUser(res.user);
    } catch (err: any) {
      if (err?.status === 401) {
        setLoginError('Invalid email or password.');
      } else if (err?.status === 403) {
        setLoginError(err.message || 'Your account is not permitted to access this console.');
      } else if (err?.status && err.status >= 500) {
        setLoginError('Authentication service is currently unavailable. Please contact your administrator.');
      } else {
        setLoginError('Unable to reach the Veltrackers API. Check your connection and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('vlt_token');
    sessionStorage.removeItem('vlt_user');
    setUser(null);
    setCrm(null);
    setProducts([]);
    setLastUpdated(null);
    setLoadError('');
    setActiveSection('dashboard');
  };

  const handleNavigate = (section: AdminSection, statusFilter?: string) => {
    if (!user || !canAccessSection(user.role, section)) return;
    setSectionStatusFilter(statusFilter);
    setActiveSection(section);
  };

  if (!user) {
    return (
      <AdminLoginView
        email={email}
        password={password}
        signingIn={signingIn}
        loginError={loginError}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={handleLogin}
      />
    );
  }

  const refreshAll = () => loadData(user);
  const safeSection: AdminSection = canAccessSection(user.role, activeSection)
    ? activeSection
    : isInstallerRole(user.role)
    ? 'installations'
    : 'dashboard';

  return (
    <AdminShell
      user={user}
      activeSection={safeSection}
      onSelectSection={(sec) => handleNavigate(sec, undefined)}
      onSignOut={handleSignOut}
      onRefresh={refreshAll}
      lastUpdated={lastUpdated}
      refreshing={loading}
      apiOnline={apiOnline}
    >
      {loadError && <ErrorBanner message={loadError} onRetry={refreshAll} onDismiss={() => setLoadError('')} />}

      {!crm && loading ? (
        <LoadingSkeleton rows={6} />
      ) : !crm ? (
        <ErrorBanner message="Administration data could not be loaded." onRetry={refreshAll} />
      ) : (
        <>
          {safeSection === 'dashboard' && (
            <DashboardModule
              crm={crm}
              products={products}
              lastUpdated={lastUpdated}
              refreshing={loading}
              onRefresh={refreshAll}
              onNavigate={handleNavigate}
            />
          )}

          {safeSection === 'enquiries' && (
            <EnquiriesModule
              crm={crm}
              initialStatusFilter={sectionStatusFilter || 'ALL'}
              onAcceptLead={async (enquiryId) => {
                await apiFetch(`/enquiries/${enquiryId}/accept`, { method: 'PATCH' });
                await refreshAll();
              }}
            />
          )}

          {safeSection === 'quotations' && (
            <QuotationsModule
              crm={crm}
              initialStatusFilter={sectionStatusFilter || 'ALL'}
              onAcceptReply={async (quoteId, replyText) => {
                await apiFetch(`/quotations/${quoteId}/accept-reply`, {
                  method: 'POST',
                  body: JSON.stringify({ replyText }),
                });
                await refreshAll();
              }}
            />
          )}

          {safeSection === 'customers' && <CustomersModule crm={crm} />}

          {safeSection === 'follow-ups' && (
            <FollowUpsModule
              crm={crm}
              initialStatusFilter={sectionStatusFilter || 'ALL'}
              onMarkDone={async (id) => {
                await apiFetch(`/follow-ups/${id}`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: 'DONE' }),
                });
                await refreshAll();
              }}
            />
          )}

          {safeSection === 'bookings' && <BookingsModule crm={crm} />}

          {safeSection === 'orders' && <OrdersModule crm={crm} />}

          {safeSection === 'payments' && (
            <PaymentsModule
              crm={crm}
              onConfirmPayment={async (quoteId) => {
                await apiFetch('/payments/confirm', {
                  method: 'POST',
                  body: JSON.stringify({ quoteId, method: 'ADMIN_CONFIRMED' }),
                });
                await refreshAll();
              }}
            />
          )}

          {safeSection === 'invoices' && <InvoicesModule crm={crm} />}

          {safeSection === 'notifications' && <NotificationsModule crm={crm} />}

          {safeSection === 'feedback' && <FeedbackModule crm={crm} />}

          {safeSection === 'inventory' && (
            <InventoryModule
              user={user}
              products={products}
              onSaveProduct={async (editingId, payload) => {
                if (editingId) {
                  await apiFetch(`/products/${editingId}`, {
                    method: 'PUT',
                    body: JSON.stringify(payload),
                  });
                } else {
                  await apiFetch('/products', {
                    method: 'POST',
                    body: JSON.stringify(payload),
                  });
                }
                await refreshAll();
              }}
              onAdjustStock={async (id, qtyOnHand) => {
                await apiFetch(`/products/${id}`, {
                  method: 'PUT',
                  body: JSON.stringify({ qtyOnHand }),
                });
                await refreshAll();
              }}
              onToggleStatus={async (id, status) => {
                await apiFetch(`/products/${id}`, {
                  method: 'PUT',
                  body: JSON.stringify({ status }),
                });
                await refreshAll();
              }}
              onDeleteProduct={async (id) => {
                await apiFetch(`/products/${id}`, { method: 'DELETE' });
                await refreshAll();
              }}
            />
          )}

          {safeSection === 'installations' &&
            (isInstallerRole(user.role) ? (
              <InstallerWorkspaceModule
                user={user}
                crm={crm}
                refreshing={loading}
                onRefresh={refreshAll}
                onUpdateStatus={async (jobId, status) => {
                  await apiFetch(`/installations/${jobId}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ status }),
                  });
                  await refreshAll();
                }}
                onFinishInstallation={async (jobId) => {
                  await apiFetch(`/installations/${jobId}/finish`, { method: 'PATCH' });
                  await refreshAll();
                }}
              />
            ) : (
              <InstallationsAdminModule
                crm={crm}
                onAllocateInstaller={async (jobId, installer, slot) => {
                  await apiFetch(`/installations/${jobId}/allocate`, {
                    method: 'PATCH',
                    body: JSON.stringify({ installer, ...(slot ? { slot } : {}) }),
                  });
                  await refreshAll();
                }}
                onUpdateStatus={async (jobId, status) => {
                  await apiFetch(`/installations/${jobId}`, {
                    method: 'PATCH',
                    body: JSON.stringify({ status }),
                  });
                  await refreshAll();
                }}
                onFinishInstallation={async (jobId) => {
                  await apiFetch(`/installations/${jobId}/finish`, { method: 'PATCH' });
                  await refreshAll();
                }}
              />
            ))}

          {safeSection === 'fleet' && <FleetControlCentre />}
        </>
      )}
    </AdminShell>
  );
}
