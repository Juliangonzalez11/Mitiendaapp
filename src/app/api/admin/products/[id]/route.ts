import { NextResponse } from 'next/server';
import { mutateStore, parseProductInput, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await req.json();

    const updated = await mutateStore((store) => {
      const index = store.products.findIndex((p) => p.id === id);
      if (index < 0) throw new StoreError('Producto no encontrado');

      const categoryIds = new Set(store.categories.map((c) => c.id));
      const parsed = parseProductInput(body, categoryIds);

      store.products[index] = {
        ...store.products[index],
        ...parsed,
        id,
      };

      return store.products[index];
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al actualizar producto' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    await mutateStore((store) => {
      store.products = store.products.filter((p) => p.id !== id);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al eliminar producto' }, { status: 500 });
  }
}
