import { NextResponse } from 'next/server';
import { readStoreData } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const data = await readStoreData();
  return NextResponse.json(data);
}
