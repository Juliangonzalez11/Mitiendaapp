import { NextResponse } from 'next/server';
import { isAdminRequest, SESSION_COOKIE, SESSION_MAX_AGE, createSessionToken } from '@/lib/auth';
import { updateAdminPassword } from '@/lib/adminCredentials';

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    currentPassword?: string;
    newPassword?: string;
    newUsername?: string;
  } | null;

  const currentPassword = body?.currentPassword ?? '';
  const newPassword = body?.newPassword ?? '';
  const newUsername = body?.newUsername ?? '';

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { error: 'Debes ingresar la contraseña actual y la nueva.' },
      { status: 400 }
    );
  }

  try {
    const result = await updateAdminPassword(currentPassword, newPassword, newUsername);
    const res = NextResponse.json(result);
    res.cookies.set(SESSION_COOKIE, await createSessionToken(result.username), {
      httpOnly: true,
      sameSite: 'strict',
      secure: new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https',
      path: '/',
      maxAge: SESSION_MAX_AGE,
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo actualizar la contraseña';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
