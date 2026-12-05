import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { UPLOAD_DIR } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { isSupabaseConfigured, uploadMediaToSupabase } from '@/lib/supabase';

const TYPES: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
};
const MAX = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Falta el archivo' }, { status: 400 });
  }

  const ext = TYPES[file.type];
  if (!ext) {
    return NextResponse.json({ error: 'Formato no permitido (PNG, JPG, WebP o SVG)' }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: 'El archivo supera 5 MB' }, { status: 400 });
  }

  const name = `${randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isSupabaseConfigured) {
    try {
      const publicUrl = await uploadMediaToSupabase(buffer, name, file.type);
      return NextResponse.json({ url: publicUrl }, { status: 201 });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error subiendo imagen a Supabase';
      return NextResponse.json({ error: msg }, { status: 500 });
    }
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buffer);
  return NextResponse.json({ url: `/api/uploads/${name}` }, { status: 201 });
}
