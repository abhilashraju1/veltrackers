'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';

export function AdminLoginView({
  email,
  password,
  signingIn,
  loginError,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: {
  email: string;
  password: string;
  signingIn: boolean;
  loginError: string;
  onEmailChange: (val: string) => void;
  onPasswordChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [clientError, setClientError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search) {
      const params = new URLSearchParams(window.location.search);
      if (params.has('email') || params.has('password')) {
        params.delete('email');
        params.delete('password');
        const nextQuery = params.toString();
        window.history.replaceState({}, '', `${window.location.pathname}${nextQuery ? `?${nextQuery}` : ''}${window.location.hash}`);
      }
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClientError('');
    if (!email.trim() || !email.includes('@')) {
      setClientError('Please enter a valid staff email address.');
      return;
    }
    if (!password) {
      setClientError('Please enter your staff password.');
      return;
    }
    onSubmit(e);
  };

  const displayError = clientError || loginError;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-[#0B1220] text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-left">
            <div className="text-lg font-bold tracking-tight text-[#0B1220]">VELTRACKERS</div>
            <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Operations &amp; CRM Console
            </div>
          </div>
        </div>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-[#0B1220]">Staff Sign In</h1>
            <p className="text-sm text-slate-600 mt-1">
              Sign in with your authorized Veltrackers staff account to access CRM, operations, and fleet tools.
            </p>
          </div>

          {displayError && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
            >
              {displayError}
            </div>
          )}

          <form method="post" onSubmit={handleFormSubmit} noValidate className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                Staff Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="name@veltrackers.co.uk"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-800 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => onPasswordChange(e.target.value)}
                  className="w-full pl-3.5 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-sm font-medium transition-colors disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
            >
              <Lock className="w-4 h-4" />
              {signingIn ? 'Signing in...' : 'Sign In to Console'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <span>Role-based staff access</span>
            <span>Invisi Track UK Ltd</span>
          </div>
        </div>
      </div>
    </div>
  );
}
