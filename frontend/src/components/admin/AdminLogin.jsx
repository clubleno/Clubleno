import React, { useState } from 'react';
import { Lock, ArrowLeft, ShieldCheck } from 'lucide-react';
import { loginAdmin } from '../../services/apiAdapter';

export default function AdminLogin({ onSuccess, onOfflineBypass, onBackToStore, backendOnline }) {
  const [email, setEmail] = useState('admin@clubleno.in');
  const [password, setPassword] = useState('ClubLeno@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await loginAdmin(email, password);
      onSuccess(data);
    } catch (err) {
      setError(err.message || 'Could not sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-leno-black flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <img src="/logos/logo-red.png" alt="Club Leno" className="h-8 w-auto" />
          <button
            onClick={onBackToStore}
            className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Storefront
          </button>
        </div>

        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-950">ADMIN CMS SIGN IN</h1>
          <p className="text-xs text-neutral-500 mt-1">
            {backendOnline
              ? 'Connected to Club Leno API (JWT + Role-Based Access Control).'
              : 'Backend server not detected on localhost:4000 — you can still preview in Local CMS Mode.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-200 rounded-xl focus:outline-none focus:border-leno-red"
            />
          </div>

          {error && <p className="text-xs font-semibold text-leno-red">{error}</p>}

          <button
            type="submit"
            disabled={loading || !backendOnline}
            className="w-full py-3 rounded-xl bg-leno-red hover:bg-leno-redDark disabled:bg-neutral-300 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Signing In...' : 'Sign In to Dashboard'}
          </button>
        </form>

        {/* Quick-Fill Seeded Role Accounts */}
        <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-3.5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-leno-red" /> Seeded RBAC Accounts (Pass: ClubLeno@123)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Super Admin', email: 'admin@clubleno.in' },
              { label: 'Content Editor', email: 'editor@clubleno.in' },
              { label: 'Ops Staff', email: 'ops@clubleno.in' },
            ].map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword('ClubLeno@123');
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-neutral-200 hover:border-leno-red text-[11px] font-semibold"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onOfflineBypass}
          className="w-full py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-xs font-semibold text-neutral-700"
        >
          Continue in Offline Local CMS Mode (No Server Required)
        </button>
      </div>
    </div>
  );
}
