import { NextResponse } from 'next/server';
import { generateId, mutateStore, readStoreData, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreSection } from '@/types/store';

export async function GET(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }
  const store = await readStoreData();
  return NextResponse.json(store.sections);
}

// Actualizar lista completa (ej: reordenar o guardar todas)
export async function PUT(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as StoreSection[];
    if (!Array.isArray(body)) throw new StoreError('Formato inválido de secciones');

    const updated = await mutateStore((store) => {
      store.sections = body;
      return store.sections;
    });

    return NextResponse.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al guardar secciones';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

// Agregar nueva sección
export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<StoreSection>;

    const created = await mutateStore((store) => {
      const newSec: StoreSection = {
        id: generateId('sec'),
        type: body.type || 'hero_banner',
        name: body.name || 'Nueva Sección',
        title: body.title || 'Título de la Sección',
        subtitle: body.subtitle || '',
        active: body.active !== false,
        order: store.sections.length + 1,
        content: body.content || {},
      };
      store.sections.push(newSec);
      return newSec;
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al crear sección';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
