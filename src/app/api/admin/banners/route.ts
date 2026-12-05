import { NextResponse } from 'next/server';
import { generateId, mutateStore, sanitizeText, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreBanner } from '@/types/store';

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<StoreBanner>;

    const created = await mutateStore((store) => {
      const banner: StoreBanner = {
        id: generateId('ban'),
        title: sanitizeText(body.title, 'Título del slider', 120),
        subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim() : '',
        badge: typeof body.badge === 'string' ? body.badge.trim() : '',
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '',
        mobileImageUrl: typeof body.mobileImageUrl === 'string' ? body.mobileImageUrl.trim() : '',
        btnText: typeof body.btnText === 'string' ? body.btnText.trim() : 'Ver Catálogo',
        btnLink: typeof body.btnLink === 'string' ? body.btnLink.trim() : '#catalogo-completo',
        active: body.active !== false,
        order: store.banners.length + 1,
      };

      store.banners.push(banner);
      return banner;
    });

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al crear slide';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as StoreBanner[];
    if (!Array.isArray(body)) throw new StoreError('Formato inválido de sliders');

    const updated = await mutateStore((store) => {
      store.banners = body.map((b, i) => ({ ...b, order: i + 1 }));
      return store.banners;
    });

    return NextResponse.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al reordenar sliders';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
