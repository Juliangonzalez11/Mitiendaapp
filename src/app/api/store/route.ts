import { NextResponse } from 'next/server';
import { getPublicStoreData } from '@/lib/storeRepo';

export const dynamic = 'force-dynamic';

export async function GET() {
  const store = await getPublicStoreData();
  return NextResponse.json(store);
}
