import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { mutateStore, sanitizeText } from '@/lib/storeRepo';
import { isAdminRequest } from '@/lib/auth';
import { StoreSettings } from '@/types/store';

export async function PUT(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<StoreSettings>;

    const updated = await mutateStore((store) => {
      store.settings = {
        ...store.settings,
        storeName: sanitizeText(body.storeName, 'Nombre de la tienda', 80),
        watermarkText: sanitizeText(body.watermarkText, 'Marca de agua', 80, false),
        tagline: sanitizeText(body.tagline, 'Lema o descripción corta', 150, false),
        announcement: sanitizeText(body.announcement, 'Anuncio o banner', 300, false),
        whatsappPhone: sanitizeText(body.whatsappPhone, 'Número de WhatsApp', 25),
        whatsappMessage: sanitizeText(body.whatsappMessage, 'Mensaje de WhatsApp', 300, false),
        currencySymbol: sanitizeText(body.currencySymbol, 'Símbolo de moneda', 5, false) || '$',
        currencyLabel: sanitizeText(body.currencyLabel, 'Código de moneda', 10, false),
        location: sanitizeText(body.location, 'Ubicación', 100, false),
        logoUrl: sanitizeText(body.logoUrl, 'Logo', 500, false),
        instagramUrl: sanitizeText(body.instagramUrl, 'Instagram', 250, false),
        instagramHandle: sanitizeText(body.instagramHandle, 'Usuario Instagram', 80, false),
        tiktokUrl: sanitizeText(body.tiktokUrl, 'TikTok', 250, false),
        tiktokHandle: sanitizeText(body.tiktokHandle, 'Usuario TikTok', 80, false),
        facebookUrl: sanitizeText(body.facebookUrl, 'Facebook', 250, false),
        facebookHandle: sanitizeText(body.facebookHandle, 'Nombre Facebook', 80, false),
        contactEmail: sanitizeText(body.contactEmail, 'Correo', 120, false),
        // Navegación
        navHomeLabel: sanitizeText(body.navHomeLabel, 'Enlace Inicio', 40, false),
        navStoreLabel: sanitizeText(body.navStoreLabel, 'Enlace Tienda', 40, false),
        navCategoriesLabel: sanitizeText(body.navCategoriesLabel, 'Enlace Categorías', 40, false),
        navFeaturedLabel: sanitizeText(body.navFeaturedLabel, 'Enlace Destacadas', 40, false),
        navContactLabel: sanitizeText(body.navContactLabel, 'Enlace Contacto', 40, false),
        // Catálogo, categorías y prendas
        catalogAllTabLabel: sanitizeText(body.catalogAllTabLabel, 'Pestaña Todas', 40, false),
        catalogSearchPlaceholder: sanitizeText(body.catalogSearchPlaceholder, 'Buscador', 100, false),
        catalogViewAllLabel: sanitizeText(body.catalogViewAllLabel, 'Enlace Ver todo', 40, false),
        catalogSortDefaultLabel: sanitizeText(body.catalogSortDefaultLabel, 'Ordenar por defecto', 60, false),
        catalogEmptyTitle: sanitizeText(body.catalogEmptyTitle, 'Título sin resultados', 60, false),
        catalogEmptySubtitle: sanitizeText(body.catalogEmptySubtitle, 'Subtítulo sin resultados', 140, false),
        categoryCtaLabel: sanitizeText(body.categoryCtaLabel, 'Botón categorías', 40, false),
        productNewBadge: sanitizeText(body.productNewBadge, 'Etiqueta Nuevo', 30, false),
        productSoldOutBadge: sanitizeText(body.productSoldOutBadge, 'Etiqueta Agotado', 30, false),
        productQuickAddLabel: sanitizeText(body.productQuickAddLabel, 'Botón agregar rápido', 50, false),
        productAddToCartLabel: sanitizeText(body.productAddToCartLabel, 'Botón agregar al carrito', 60, false),
        productWhatsappOrderLabel: sanitizeText(body.productWhatsappOrderLabel, 'Botón pedir por WhatsApp', 80, false),
        whatsappFloatLabel: sanitizeText(body.whatsappFloatLabel, 'Botón flotante WhatsApp', 30, false),
        cardBgColor: sanitizeText(body.cardBgColor, 'Color fondo tarjetas', 30, false),
        cardBorderColor: sanitizeText(body.cardBorderColor, 'Color recuadro tarjetas', 30, false),
        // Promociones globales
        promoDefaultIncrement:
          typeof body.promoDefaultIncrement === 'number' && Number.isFinite(body.promoDefaultIncrement)
            ? Math.max(0, Math.min(500000, Math.round(body.promoDefaultIncrement)))
            : store.settings.promoDefaultIncrement ?? 35000,
        promoBadgeStyle: body.promoBadgeStyle === 'offer' ? 'offer' : 'percent',
        promoBadgeLabel: sanitizeText(body.promoBadgeLabel, 'Etiqueta oferta', 25, false) || 'OFERTA',
        // Footer y tienda virtual
        virtualStoreBadge: sanitizeText(body.virtualStoreBadge, 'Etiqueta tienda virtual', 120, false),
        footerTrust1: sanitizeText(body.footerTrust1, 'Garantía 1', 80, false),
        footerTrust2: sanitizeText(body.footerTrust2, 'Garantía 2', 80, false),
        footerNavTitle: sanitizeText(body.footerNavTitle, 'Título navegación footer', 60, false),
        footerHeadline: sanitizeText(body.footerHeadline, 'Frase principal footer', 180, false),
        footerDescription: sanitizeText(body.footerDescription, 'Descripción footer', 400, false),
        footerSocialTitle: sanitizeText(body.footerSocialTitle, 'Título redes footer', 80, false),
        footerSocialSubtitle: sanitizeText(body.footerSocialSubtitle, 'Subtítulo redes footer', 180, false),
        footerWhatsappText: sanitizeText(body.footerWhatsappText, 'Texto WhatsApp footer', 80, false),
        footerShippingText: sanitizeText(body.footerShippingText, 'Texto envíos footer', 120, false),
        footerCopyright: sanitizeText(body.footerCopyright, 'Texto copyright', 120, false),
      };
      return store.settings;
    });

    revalidatePath('/');
    revalidatePath('/store');
    revalidatePath('/admin');

    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error al actualizar configuración';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
