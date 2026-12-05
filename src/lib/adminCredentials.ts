import { promises as fs } from 'fs';
import path from 'path';
import { hashPassword, safeEqual, verifyPassword } from '@/lib/auth';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/supabase';

const ADMIN_AUTH_FILE = path.join(process.cwd(), 'data', 'admin-auth.json');

export interface AdminCredentialRecord {
  email: string;
  passwordHash: string;
  updatedAt: string;
}

export async function getStoredAdminCredential(): Promise<AdminCredentialRecord | null> {
  if (isSupabaseConfigured && supabaseAdmin) {
    try {
      const { data, error } = await supabaseAdmin
        .from('admin_credentials')
        .select('email, password_hash, updated_at')
        .eq('id', 'primary')
        .maybeSingle();

      if (!error && data?.password_hash) {
        return {
          email: String(data.email || '').trim().toLowerCase(),
          passwordHash: String(data.password_hash),
          updatedAt: String(data.updated_at || ''),
        };
      }
    } catch {
      // fallback to env if table not yet seeded
    }
    return null;
  }

  try {
    const raw = await fs.readFile(ADMIN_AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<AdminCredentialRecord>;
    if (parsed.passwordHash && parsed.email) {
      return {
        email: parsed.email.trim().toLowerCase(),
        passwordHash: parsed.passwordHash,
        updatedAt: parsed.updatedAt || '',
      };
    }
  } catch {
    // no local override yet
  }
  return null;
}

export async function verifyAdminLogin(email: string, password: string): Promise<boolean> {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD;
  if (!envEmail || !envPass) return false;

  const stored = await getStoredAdminCredential();
  const targetEmail = stored?.email || envEmail;
  const emailOk = await safeEqual(email.trim().toLowerCase(), targetEmail);
  if (!emailOk) return false;

  if (stored?.passwordHash) {
    return verifyPassword(password, stored.passwordHash);
  }
  return safeEqual(password, envPass);
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true; persistedIn: 'supabase' | 'local' }> {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!envEmail) {
    throw new Error('ADMIN_EMAIL no está configurado en el servidor.');
  }

  const stored = await getStoredAdminCredential();
  const activeEmail = stored?.email || envEmail;

  const currentOk = await verifyAdminLogin(activeEmail, currentPassword);
  if (!currentOk) {
    throw new Error('La contraseña actual no es correcta.');
  }

  if (newPassword.length < 8) {
    throw new Error('La nueva contraseña debe tener al menos 8 caracteres.');
  }
  if (newPassword === currentPassword) {
    throw new Error('La nueva contraseña debe ser diferente a la actual.');
  }

  const passwordHash = await hashPassword(newPassword);
  const updatedAt = new Date().toISOString();

  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from('admin_credentials').upsert(
      {
        id: 'primary',
        email: activeEmail,
        password_hash: passwordHash,
        updated_at: updatedAt,
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new Error(`No se pudo guardar la clave en Supabase: ${error.message}`);
    }
    return { ok: true, persistedIn: 'supabase' };
  }

  await fs.mkdir(path.dirname(ADMIN_AUTH_FILE), { recursive: true });
  const tmp = `${ADMIN_AUTH_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(
    tmp,
    JSON.stringify({ email: activeEmail, passwordHash, updatedAt }, null, 2),
    'utf8'
  );
  await fs.rename(tmp, ADMIN_AUTH_FILE);
  return { ok: true, persistedIn: 'local' };
}
