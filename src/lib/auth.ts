/**
 * Autenticación del administrador (único usuario).
 * Token = base64url(payload).base64url(HMAC-SHA256). Usa Web Crypto para
 * funcionar tanto en el proxy como en los route handlers.
 */
export const SESSION_COOKIE = 'admin_session';
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 horas

const enc = new TextEncoder();

function secret(): string {
  const s = process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!s || s.length < 16) throw new Error('Falta ADMIN_SESSION_SECRET en las variables de entorno');
  return s;
}

function toB64Url(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function hmacKey(usage: 'sign' | 'verify') {
  return crypto.subtle.importKey('raw', enc.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);
}

export async function createSessionToken(email: string): Promise<string> {
  const payload = toB64Url(
    enc.encode(JSON.stringify({ sub: email, exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE }))
  );
  const sig = await crypto.subtle.sign('HMAC', await hmacKey('sign'), enc.encode(payload));
  return `${payload}.${toB64Url(sig)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  try {
    const ok = await crypto.subtle.verify('HMAC', await hmacKey('verify'), fromB64Url(sig) as BufferSource, enc.encode(payload));
    if (!ok) return false;
    const data = JSON.parse(new TextDecoder().decode(fromB64Url(payload))) as { sub: string; exp: number };
    if (data.exp < Date.now() / 1000) return false;
    return Boolean(data.sub && data.sub.trim().length > 0);
  } catch {
    return false;
  }
}

/** Comparación en tiempo constante (hash de ambos para igualar longitudes). */
export async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', enc.encode(a)),
    crypto.subtle.digest('SHA-256', enc.encode(b)),
  ]);
  const x = new Uint8Array(ha);
  const y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

/** Verifica la sesión a partir de la cabecera Cookie (para route handlers). */
export async function isAdminRequest(req: Request): Promise<boolean> {
  const cookie = req.headers.get('cookie') ?? '';
  const match = cookie.split(/;\s*/).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  return verifySessionToken(match?.slice(SESSION_COOKIE.length + 1));
}

const PBKDF2_ITERATIONS = 120_000;

/** Genera un hash seguro PBKDF2-SHA256 con salt aleatorio (formato: pbkdf2$iter$saltB64Url$hashB64Url). */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    key,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toB64Url(salt)}$${toB64Url(bits)}`;
}

/** Verifica una contraseña contra un hash PBKDF2-SHA256 en tiempo constante. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations < 10_000) return false;
  try {
    const salt = fromB64Url(parts[2]);
    const expected = parts[3];
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, [
      'deriveBits',
    ]);
    const bits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: salt as BufferSource,
        iterations,
        hash: 'SHA-256',
      },
      key,
      256
    );
    return safeEqual(toB64Url(bits), expected);
  } catch {
    return false;
  }
}

export const OTP_COOKIE = 'admin_reset_otp';

export async function createOtpToken(code: string, targetEmail: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(`${code}:${targetEmail.toLowerCase()}`));
  const payload = toB64Url(
    enc.encode(
      JSON.stringify({
        h: toB64Url(digest),
        to: targetEmail.toLowerCase(),
        exp: Math.floor(Date.now() / 1000) + 600, // 10 minutos
      })
    )
  );
  const sig = await crypto.subtle.sign('HMAC', await hmacKey('sign'), enc.encode(payload));
  return `${payload}.${toB64Url(sig)}`;
}

export async function verifyOtpToken(
  token: string | undefined | null,
  code: string,
  targetEmail: string
): Promise<boolean> {
  if (!token) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  try {
    const ok = await crypto.subtle.verify(
      'HMAC',
      await hmacKey('verify'),
      fromB64Url(sig) as BufferSource,
      enc.encode(payload)
    );
    if (!ok) return false;
    const data = JSON.parse(new TextDecoder().decode(fromB64Url(payload))) as {
      h: string;
      to: string;
      exp: number;
    };
    if (data.exp < Date.now() / 1000) return false;
    if (data.to !== targetEmail.toLowerCase()) return false;
    const digest = await crypto.subtle.digest(
      'SHA-256',
      enc.encode(`${code.trim()}:${targetEmail.toLowerCase()}`)
    );
    return safeEqual(toB64Url(digest), data.h);
  } catch {
    return false;
  }
}
