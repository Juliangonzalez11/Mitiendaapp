import { NextResponse } from 'next/server';
import { isAdminRequest } from '@/lib/auth';
import { updateAdminPassword } from '@/lib/adminCredentials';

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as {
    currentPassword?: string;
    newPassword?: string;
  } | null;

  const currentPassword = body?.currentPassword ?? '';
  const newPassword = body?.newPassword ?? '';

  if (!currentPassword || !newPassword) {
    return NextResponse.json(
      { error: 'Debes ingresar la contraseña actual y la nueva.' },
      { status: 400 }
    );
  }

  try {
    const result = await updateAdminPassword(currentPassword, newPassword);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'No se pudo actualizar la contraseña';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
