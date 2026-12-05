'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Loader2, Lock, ArrowLeft } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).catch(() => null);

    if (res?.ok) {
      const next = params.get('next');
      router.replace(next && next.startsWith('/admin') ? next : '/admin');
      router.refresh();
      return;
    }

    const data = res ? await res.json().catch(() => ({})) : {};
    setError(data.error ?? 'Credenciales incorrectas o error en el servidor.');
    setLoading(false);
  };

  const inputStyle =
    'w-full px-4 py-3 text-sm bg-[#F4F4F4] border border-[#D4D4D4] rounded-xl text-[#0A0A0A] placeholder-[#404040]/60 focus:outline-none focus:border-[#262626] focus:bg-[#FFFFFF] transition-all';

  return (
    <div className="w-full max-w-sm space-y-4">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-black text-[#FFFFFF] hover:text-[#FFFFFF] uppercase tracking-wider"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Volver a Kong sttyles</span>
      </Link>

      <form
        onSubmit={submit}
        className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-3xl p-7 sm:p-8 shadow-2xl space-y-5 text-[#0A0A0A]"
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-[#262626] text-[#FFFFFF] flex items-center justify-center shadow-lg shadow-[#262626]/30">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tight text-[#0A0A0A]">
              Kong sttyles Admin
            </h1>
            <p className="text-xs font-bold text-[#262626] mt-0.5">
              Acceso exclusivo del administrador
            </p>
          </div>
        </div>

        <div className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-black text-[#0A0A0A] uppercase tracking-wider mb-1.5">
              Usuario o Correo de Administrador
            </label>
            <input
              type="text"
              autoComplete="username"
              required
              autoFocus
              placeholder="Julianmgonzalezv"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputStyle}
            />
          </div>

          <div>
            <label className="block text-[11px] font-black text-[#0A0A0A] uppercase tracking-wider mb-1.5">
              Contraseña
            </label>
            <input
              type="password"
              autoComplete="current-password"
              required
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputStyle}
            />
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="text-xs font-bold text-[#E11D48] bg-[#FFF1F2] border border-[#FECDD3] rounded-xl px-3.5 py-2.5 leading-relaxed"
          >
            {error}
          </p>
        )}

        <button
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#0A0A0A] hover:bg-[#262626] disabled:opacity-60 text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl transition-all shadow-md cursor-pointer active:scale-95"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Lock className="w-4 h-4" />
          )}
          <span>Ingresar al Panel</span>
        </button>
      </form>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,_#000000_0%,_#111111_50%,_#0A0A0A_100%)] p-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
