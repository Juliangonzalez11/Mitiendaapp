'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, Loader2, Lock, ArrowLeft, Eye, EyeOff, Mail, KeyRound } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Recuperación / Cambio de clave con código al correo maurorpte324@gmail.com
  const [mode, setMode] = useState<'login' | 'recover'>('login');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [recoverMsg, setRecoverMsg] = useState('');
  const [recoverLoading, setRecoverLoading] = useState(false);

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

  const requestOtp = async () => {
    setRecoverLoading(true);
    setError('');
    setRecoverMsg('');

    const res = await fetch('/api/admin/forgot-password', { method: 'POST' }).catch(() => null);
    const data = res ? await res.json().catch(() => ({})) : {};
    setRecoverLoading(false);

    if (res?.ok) {
      setOtpSent(true);
      setRecoverMsg(`Código de 6 dígitos enviado a ${data.sentTo || 'maurorpte324@gmail.com'}.`);
    } else {
      setError(data.error ?? 'No se pudo enviar el código de verificación.');
    }
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('La nueva contraseña debe tener mínimo 8 caracteres.');
      return;
    }
    setRecoverLoading(true);
    setError('');

    const res = await fetch('/api/admin/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: otpCode,
        newPassword,
        newUsername,
      }),
    }).catch(() => null);

    if (res?.ok) {
      router.replace('/admin');
      router.refresh();
      return;
    }

    const data = res ? await res.json().catch(() => ({})) : {};
    setError(data.error ?? 'Código inválido o expirado.');
    setRecoverLoading(false);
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
        <span>Volver a la tienda</span>
      </Link>

      {mode === 'login' ? (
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
                Panel Administrador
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
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${inputStyle} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#404040] hover:text-[#0A0A0A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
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
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
            <span>Ingresar al Panel</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('recover');
              setError('');
              setRecoverMsg('');
            }}
            className="w-full text-center text-[11px] font-extrabold text-[#262626] hover:text-[#0A0A0A] underline cursor-pointer"
          >
            ¿Olvidaste o quieres cambiar tu clave? (Código a tu correo)
          </button>
        </form>
      ) : (
        <div className="w-full bg-[#FFFFFF] border border-[#E5E5E5] rounded-3xl p-7 sm:p-8 shadow-2xl space-y-5 text-[#0A0A0A]">
          <div className="flex flex-col items-center text-center gap-2.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0A0A0A] text-[#FFFFFF] flex items-center justify-center">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-black uppercase tracking-tight">Cambiar Clave por Correo</h1>
            <p className="text-xs text-[#404040] leading-relaxed">
              Enviaremos un código de verificación de 6 dígitos únicamente a{' '}
              <strong className="text-[#0A0A0A]">maurorpte324@gmail.com</strong>.
            </p>
          </div>

          {!otpSent ? (
            <button
              type="button"
              disabled={recoverLoading}
              onClick={requestOtp}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#0A0A0A] hover:bg-[#262626] disabled:opacity-60 text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer transition-all"
            >
              {recoverLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
              <span>Enviar código a mi correo</span>
            </button>
          ) : (
            <form onSubmit={submitReset} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-black text-[#0A0A0A] uppercase tracking-wider mb-1.5">
                  Código de 6 dígitos
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
                  className={`${inputStyle} text-center tracking-[0.4em] font-black text-base`}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-[#0A0A0A] uppercase tracking-wider mb-1.5">
                  Nuevo Usuario (opcional)
                </label>
                <input
                  type="text"
                  minLength={3}
                  placeholder="Julianmgonzalezv"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className={inputStyle}
                />
              </div>

              <div>
                <label className="block text-[11px] font-black text-[#0A0A0A] uppercase tracking-wider mb-1.5">
                  Nueva Contraseña (mín. 8)
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    placeholder="Nueva clave"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${inputStyle} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    aria-label={showNewPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#404040] hover:text-[#0A0A0A] cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={recoverLoading}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-[#0A0A0A] hover:bg-[#262626] disabled:opacity-60 text-[#FFFFFF] text-xs sm:text-sm font-black rounded-xl cursor-pointer transition-all"
              >
                {recoverLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
                <span>Guardar nueva clave y entrar</span>
              </button>

              <button
                type="button"
                disabled={recoverLoading}
                onClick={requestOtp}
                className="w-full text-center text-[11px] font-bold text-[#404040] hover:text-[#0A0A0A] underline cursor-pointer"
              >
                Reenviar código
              </button>
            </form>
          )}

          {recoverMsg && (
            <p className="text-xs font-bold text-[#059669] bg-[#ECFDF5] border border-[#6EE7B7] rounded-xl px-3.5 py-2.5 leading-relaxed">
              {recoverMsg}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="text-xs font-bold text-[#E11D48] bg-[#FFF1F2] border border-[#FECDD3] rounded-xl px-3.5 py-2.5 leading-relaxed"
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
              setRecoverMsg('');
            }}
            className="w-full text-center text-[11px] font-extrabold text-[#262626] hover:text-[#0A0A0A] underline cursor-pointer"
          >
            Volver a iniciar sesión
          </button>
        </div>
      )}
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
