import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { mutateStore, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreSection } from '@/types/store';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = (await req.json()) as Partial<StoreSection>;

    const updated = await mutateStore((store) => {
      const index = store.sections.findIndex((s) => s.id === id);
      if (index < 0) throw new StoreError('Sección no encontrada');

      store.sections[index] = {
        ...store.sections[index],
        ...body,
        content: {
          ...store.sections[index].content,
          ...(body.content || {}),
        },
        id, // no mutar ID
      };

      return store.sections[index];
    });

    revalidatePath('/');
    revalidatePath('/store');
    revalidatePath('/admin');

    return NextResponse.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al actualizar sección';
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
      store.sections = store.sections.filter((s) => s.id !== id);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al eliminar sección';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
