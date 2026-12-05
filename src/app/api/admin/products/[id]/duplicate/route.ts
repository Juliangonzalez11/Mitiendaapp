import { NextResponse } from 'next/server';
import { generateId, mutateStore, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreProduct } from '@/types/store';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const duplicated = await mutateStore((store) => {
      const orig = store.products.find((p) => p.id === id);
      if (!orig) throw new StoreError('Producto a duplicar no encontrado');

      const copy: StoreProduct = {
        ...orig,
        id: generateId('prod'),
        name: `${orig.name} (Copia)`,
        createdAt: new Date().toISOString(),
      };

      store.products.unshift(copy);
      return copy;
    });

    return NextResponse.json(duplicated, { status: 201 });
  } catch (err) {
    if (err instanceof StoreError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Error al duplicar producto' }, { status: 500 });
  }
}
