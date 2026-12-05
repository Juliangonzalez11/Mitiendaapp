import { NextResponse } from 'next/server';
import { generateId, mutateStore, parseProductInput, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreProduct } from '@/types/store';

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await req.json();

    const created = await mutateStore((store) => {
      const categoryIds = new Set(store.categories.map((c) => c.id));
      const parsed = parseProductInput(body, categoryIds);

      const newProduct: StoreProduct = {
        id: generateId('prod'),
        ...parsed,
      };

      store.products.unshift(newProduct);
      return newProduct;
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al crear producto' }, { status: 500 });
  }
}
