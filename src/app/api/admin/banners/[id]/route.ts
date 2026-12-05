import { NextResponse } from 'next/server';
import { mutateStore, sanitizeText, StoreError } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreBanner } from '@/types/store';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await params;

  try {
    const body = (await req.json()) as Partial<StoreBanner>;

    const updated = await mutateStore((store) => {
      const idx = store.banners.findIndex((b) => b.id === id);
      if (idx < 0) throw new StoreError('Banner no encontrado');

      store.banners[idx] = {
        ...store.banners[idx],
        title: body.title ? sanitizeText(body.title, 'Título', 120) : store.banners[idx].title,
        subtitle: typeof body.subtitle === 'string' ? body.subtitle.trim() : store.banners[idx].subtitle,
        badge: typeof body.badge === 'string' ? body.badge.trim() : store.banners[idx].badge,
        imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl.trim() : store.banners[idx].imageUrl,
        mobileImageUrl: typeof body.mobileImageUrl === 'string' ? body.mobileImageUrl.trim() : store.banners[idx].mobileImageUrl,
        btnText: typeof body.btnText === 'string' ? body.btnText.trim() : store.banners[idx].btnText,
        btnLink: typeof body.btnLink === 'string' ? body.btnLink.trim() : store.banners[idx].btnLink,
        active: typeof body.active === 'boolean' ? body.active : store.banners[idx].active,
      };

      return store.banners[idx];
    });

    return NextResponse.json(updated);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al actualizar banner';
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
      store.banners = store.banners.filter((b) => b.id !== id);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error al eliminar banner';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
