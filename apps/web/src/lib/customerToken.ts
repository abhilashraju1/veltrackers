'use client';

/**
 * Extracts customer access token from URL (?token=...) without leaving it exposed
 * in browser history/referrers, persisting it only in tab-scoped sessionStorage.
 */
export function resolveAndScrubCustomerToken(scopeKey: string, explicitToken?: string): string {
  if (explicitToken && explicitToken.trim()) {
    return explicitToken.trim();
  }
  if (typeof window === 'undefined') return '';

  const storageKey = `vt_customer_token_${scopeKey}`;
  const url = new URL(window.location.href);
  const queryToken = url.searchParams.get('token');

  if (queryToken && queryToken.trim()) {
    const clean = queryToken.trim();
    try {
      window.sessionStorage.setItem(storageKey, clean);
    } catch {
      // sessionStorage unavailable in restricted mode
    }
    url.searchParams.delete('token');
    const nextSearch = url.searchParams.toString();
    const cleanPath = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
    window.history.replaceState(null, '', cleanPath);
    return clean;
  }

  try {
    return window.sessionStorage.getItem(storageKey) || '';
  } catch {
    return '';
  }
}
