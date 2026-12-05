import { NextResponse } from 'next/server';
import {
  OTP_COOKIE,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifyOtpToken,
} from '@/lib/auth';
import { setAdminPasswordDirect } from '@/lib/adminCredentials';

const RECOVERY_EMAIL = (process.env.ADMIN_RECOVERY_EMAIL || 'maurorpte324@gmail.com').trim().toLowerCase();

export async function POST(req: Request) {
  const cookieHeader = req.headers.get('cookie') ?? '';
  const match = cookieHeader.split(/;\s*/).find((c) => c.startsWith(`${OTP_COOKIE}=`));
  const otpToken = match?.slice(OTP_COOKIE.length + 1);

  const body = (await req.json().catch(() => null)) as {
    code?: string;
    newPassword?: string;
    newUsername?: string;
  } | null;

  const code = (body?.code ?? '').trim();
  const newPassword = body?.newPassword ?? '';
  const newUsername = body?.newUsername ?? '';

  if (!code || !newPassword) {
    return NextResponse.json(
      { error: 'Ingresa el código de 6 dígitos y la nueva contraseña.' },
      { status: 400 }
    );
  }

  const valid = await verifyOtpToken(otpToken, code, RECOVERY_EMAIL);
  if (!valid) {
    return NextResponse.json(
      { error: 'El código es incorrecto o ya expiró. Solicita uno nuevo.' },
      { status: 401 }
    );
  }

  try {
    const result = await setAdminPasswordDirect(newPassword, newUsername);
    const res = NextResponse.json(result);
    res.cookies.delete(OTP_COOKIE);
    res.cookies.set(SESSION_COOKIE, await createSessionToken(result.username), {
      httpOnly: true,
      sameSite: 'strict',
      secure: new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo actualizar la clave';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
