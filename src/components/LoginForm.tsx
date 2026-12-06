'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/api-client';
import { createSupabaseBrowserClient } from '@/lib/supabase/browser';

export default function LoginForm({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (authError) {
      setError(authError.message);
      return;
    }
    router.replace('/dashboard');
    router.refresh();
  }

  async function enterDemo(role: 'salesperson' | 'manager') {
    setBusy(true);
    setError('');
    try {
      await api('/api/auth/demo', 'POST', { role });
      router.replace('/dashboard');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="card w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-indigo-600" />
          <div>
            <h1 className="text-lg font-semibold">Sign in to SalesPilot</h1>
            <p className="text-sm text-slate-500">AI-powered sales research and follow-up</p>
          </div>
        </div>

        {demoMode ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <strong>Demo mode.</strong> Supabase is not configured, so the app uses sample in-memory data. Choose a role to explore.
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="btn btn-primary" disabled={busy} onClick={() => enterDemo('salesperson')}>Salesperson</button>
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => enterDemo('manager')}>Manager</button>
            </div>
          </div>
        ) : (
          <form onSubmit={signIn} className="space-y-4">
            <label className="block">
              <span className="label">Email</span>
              <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input className="input" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
        )}

        {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}
      </div>
    </div>
  );
}
