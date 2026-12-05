import { NextResponse } from 'next/server';
import { generateId, mutateStore, sanitizeText, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreCollection } from '@/types/store';

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<StoreCollection>;

    const created = await mutateStore((store) => {
      const collection: StoreCollection = {
        id: generateId('col'),
        name: sanitizeText(body.name, 'Nombre de la colección', 100),
        description: typeof body.description === 'string' ? body.description.trim() : '',
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '',
        productIds: Array.isArray(body.productIds) ? body.productIds.map(String) : [],
        active: body.active !== false,
      };

      store.collections.push(collection);
      return collection;
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al crear colección';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
