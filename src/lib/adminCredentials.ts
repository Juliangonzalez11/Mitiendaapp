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

export async function verifyAdminLogin(username: string, password: string): Promise<string | null> {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const envPass = process.env.ADMIN_PASSWORD || '';

  const stored = await getStoredAdminCredential();
  const targetUser = stored?.email || envEmail;
  if (!targetUser) return null;

  const userOk = await safeEqual(username.trim().toLowerCase(), targetUser);
  if (!userOk) return null;

  if (stored?.passwordHash) {
    const ok = await verifyPassword(password, stored.passwordHash);
    return ok ? targetUser : null;
  }

  if (!envPass) return null;
  const ok = await safeEqual(password, envPass);
  return ok ? targetUser : null;
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string,
  newUsername?: string
): Promise<{ ok: true; username: string; persistedIn: 'supabase' | 'local' }> {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const stored = await getStoredAdminCredential();
  const activeUser = stored?.email || envEmail;
  if (!activeUser) {
    throw new Error('ADMIN_EMAIL no está configurado en el servidor.');
  }

  const verifiedUser = await verifyAdminLogin(activeUser, currentPassword);
  if (!verifiedUser) {
    throw new Error('La contraseña actual no es correcta.');
  }

  const nextUser = newUsername?.trim().toLowerCase() || activeUser;
  if (nextUser.length < 3) {
    throw new Error('El usuario debe tener al menos 3 caracteres.');
  }
  if (newPassword.length < 8) {
    throw new Error('La nueva contraseña debe tener al menos 8 caracteres.');
  }

  const passwordHash = await hashPassword(newPassword);
  const updatedAt = new Date().toISOString();

  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from('admin_credentials').upsert(
      {
        id: 'primary',
        email: nextUser,
        password_hash: passwordHash,
        updated_at: updatedAt,
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new Error(`No se pudo guardar en Supabase: ${error.message}`);
    }
    return { ok: true, username: nextUser, persistedIn: 'supabase' };
  }

  await fs.mkdir(path.dirname(ADMIN_AUTH_FILE), { recursive: true });
  const tmp = `${ADMIN_AUTH_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(
    tmp,
    JSON.stringify({ email: nextUser, passwordHash, updatedAt }, null, 2),
    'utf8'
  );
  await fs.rename(tmp, ADMIN_AUTH_FILE);
  return { ok: true, username: nextUser, persistedIn: 'local' };
}

export async function setAdminPasswordDirect(
  newPassword: string,
  newUsername?: string
): Promise<{ ok: true; username: string; persistedIn: 'supabase' | 'local' }> {
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || '';
  const stored = await getStoredAdminCredential();
  const activeUser = stored?.email || envEmail || 'julianmgonzalezv';

  const nextUser = newUsername?.trim().toLowerCase() || activeUser;
  if (nextUser.length < 3) {
    throw new Error('El usuario debe tener al menos 3 caracteres.');
  }
  if (newPassword.length < 8) {
    throw new Error('La nueva contraseña debe tener al menos 8 caracteres.');
  }

  const passwordHash = await hashPassword(newPassword);
  const updatedAt = new Date().toISOString();

  if (isSupabaseConfigured && supabaseAdmin) {
    const { error } = await supabaseAdmin.from('admin_credentials').upsert(
      {
        id: 'primary',
        email: nextUser,
        password_hash: passwordHash,
        updated_at: updatedAt,
      },
      { onConflict: 'id' }
    );
    if (error) {
      throw new Error(`No se pudo guardar en Supabase: ${error.message}`);
    }
    return { ok: true, username: nextUser, persistedIn: 'supabase' };
  }

  await fs.mkdir(path.dirname(ADMIN_AUTH_FILE), { recursive: true });
  const tmp = `${ADMIN_AUTH_FILE}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(
    tmp,
    JSON.stringify({ email: nextUser, passwordHash, updatedAt }, null, 2),
    'utf8'
  );
  await fs.rename(tmp, ADMIN_AUTH_FILE);
  return { ok: true, username: nextUser, persistedIn: 'local' };
}
