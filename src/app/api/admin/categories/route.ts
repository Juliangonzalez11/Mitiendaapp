import { NextResponse } from 'next/server';
import { generateId, mutateStore, parseCategoryInput, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { ProductCategory } from '@/types/store';

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = parseCategoryInput(body);

    const category = await mutateStore((store) => {
      const newCat: ProductCategory = {
        id: generateId('cat'),
        ...parsed,
        order: store.categories.length + 1,
      };
      store.categories.push(newCat);
      return newCat;
    });

    return NextResponse.json(category, { status: 201 });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al crear la categoría' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as ProductCategory[];
    if (!Array.isArray(body)) throw new StoreError('Formato inválido de categorías');

    const updated = await mutateStore((store) => {
      store.categories = body.map((c, i) => ({ ...c, order: i + 1 }));
      return store.categories;
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al reordenar categorías' }, { status: 500 });
  }
}
