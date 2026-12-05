import { NextResponse } from 'next/server';
import { OTP_COOKIE, createOtpToken } from '@/lib/auth';

const RECOVERY_EMAIL = (process.env.ADMIN_RECOVERY_EMAIL || 'maurorpte324@gmail.com').trim().toLowerCase();

// Límite básico de solicitudes de código: 5 cada 10 minutos por IP
const otpRequests = new Map<string, { count: number; reset: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const rec = otpRequests.get(ip);
  if (rec && rec.reset > now && rec.count >= 5) {
    return NextResponse.json(
      { error: 'Ya enviamos varios códigos. Espera unos minutos o revisa tu correo.' },
      { status: 429 }
    );
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (!resendKey) {
    return NextResponse.json(
      {
        error:
          'Falta configurar RESEND_API_KEY en las variables de entorno del servidor.',
      },
      { status: 500 }
    );
  }

  // Generar código seguro de 6 dígitos
  const num = crypto.getRandomValues(new Uint32Array(1))[0] % 900000;
  const code = String(100000 + num);

  const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'Kong Styles Admin <onboarding@resend.dev>';

  const emailRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [RECOVERY_EMAIL],
      subject: `Código de verificación (${code}) - Cambio de clave Admin`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5;">
          <h2 style="margin: 0 0 12px; color: #0a0a0a; text-transform: uppercase; letter-spacing: 2px;">Código de Seguridad</h2>
          <p style="color: #404040; font-size: 14px; line-height: 1.5;">
            Usa este código para cambiar tu usuario o contraseña del panel administrador. Expira en <strong>10 minutos</strong>.
          </p>
          <div style="margin: 24px 0; padding: 16px; background: #0a0a0a; color: #ffffff; font-size: 32px; font-weight: 900; letter-spacing: 8px; text-align: center;">
            ${code}
          </div>
          <p style="color: #737373; font-size: 12px;">
            Si no solicitaste este cambio, ignora este mensaje.
          </p>
        </div>
      `,
    }),
  }).catch(() => null);

  if (!emailRes || !emailRes.ok) {
    const detail = emailRes ? await emailRes.text().catch(() => '') : '';
    return NextResponse.json(
      { error: `No se pudo enviar el correo de verificación. ${detail.slice(0, 120)}` },
      { status: 502 }
    );
  }

  otpRequests.set(
    ip,
    rec && rec.reset > now ? { ...rec, count: rec.count + 1 } : { count: 1, reset: now + 10 * 60_000 }
  );

  try {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(OTP_COOKIE, await createOtpToken(code, RECOVERY_EMAIL), {
      httpOnly: true,
      sameSite: 'strict',
      secure: new URL(req.url).protocol === 'https:' || req.headers.get('x-forwarded-proto') === 'https',
      path: '/',
      maxAge: 600,
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error generando token de verificación';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
