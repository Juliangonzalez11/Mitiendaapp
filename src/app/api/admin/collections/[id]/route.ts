import { NextResponse } from 'next/server';
import { mutateStore, sanitizeText, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreCollection } from '@/types/store';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = (await req.json()) as Partial<StoreCollection>;

    const updated = await mutateStore((store) => {
      const idx = store.collections.findIndex((c) => c.id === id);
      if (idx < 0) throw new StoreError('Colección no encontrada');

      store.collections[idx] = {
        ...store.collections[idx],
        name: body.name ? sanitizeText(body.name, 'Nombre', 100) : store.collections[idx].name,
        description: typeof body.description === 'string' ? body.description.trim() : store.collections[idx].description,
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() : store.collections[idx].imageUrl,
        productIds: Array.isArray(body.productIds) ? body.productIds.map(String) : store.collections[idx].productIds,
        active: typeof body.active === 'boolean' ? body.active : store.collections[idx].active,
      };

      return store.collections[idx];
    });

    return NextResponse.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al actualizar colección';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    await mutateStore((store) => {
      store.collections = store.collections.filter((c) => c.id !== id);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al eliminar colección';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
