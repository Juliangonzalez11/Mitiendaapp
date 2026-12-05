import { NextResponse } from 'next/server';
import { SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from '@/lib/auth';
import { verifyAdminLogin } from '@/lib/adminCredentials';

// Freno básico contra fuerza bruta: 5 intentos fallidos por IP cada 10 minutos.
const attempts = new Map<string, { count: number; reset: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const rec = attempts.get(ip);
  if (rec && rec.reset > now && rec.count >= 5) {
    return NextResponse.json({ error: 'Demasiados intentos. Espera unos minutos.' }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as { email?: string; password?: string } | null;
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    return NextResponse.json({ error: 'Admin no configurado en el servidor (.env.local).' }, { status: 500 });
  }

  const ok = await verifyAdminLogin(body?.email ?? '', body?.password ?? '');
  if (!ok) {
    attempts.set(ip, rec && rec.reset > now ? { ...rec, count: rec.count + 1 } : { count: 1, reset: now + 10 * 60_000 });
    return NextResponse.json({ error: 'Credenciales incorrectas.' }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(adminEmail), {
    httpOnly: true,
    sameSite: 'strict',
    secure: new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
