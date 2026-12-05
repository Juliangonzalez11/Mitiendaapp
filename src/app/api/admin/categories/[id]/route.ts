import { NextResponse } from 'next/server';
import { mutateStore, parseCategoryInput, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = parseCategoryInput(body);

    const updated = await mutateStore((store) => {
      const index = store.categories.findIndex((c) => c.id === id);
      if (index < 0) throw new StoreError('Categoría no encontrada');

      store.categories[index] = {
        ...store.categories[index],
        ...parsed,
      };
      return store.categories[index];
    });

    return NextResponse.json(updated);
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al actualizar categoría' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    await mutateStore((store) => {
      // Verificar si hay productos en esta categoría
      const hasProducts = store.products.some((p) => p.categoryId === id);
      if (hasProducts) {
        throw new StoreError('No puedes eliminar una categoría que contiene productos. Reasigna o elimina los productos primero.');
      }

      store.categories = store.categories.filter((c) => c.id !== id);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al eliminar categoría' }, { status: 500 });
  }
}
