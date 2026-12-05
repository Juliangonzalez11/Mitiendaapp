import React from 'react';
import type { Metadata } from 'next';
import { getPublicStoreData } from '@/lib/storeRepo';
import { DirectCatalogView } from '@/components/DirectCatalogView';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const store = await getPublicStoreData();
  const name = store.settings.storeName || 'Palmer Style';
  return {
    title: `Catálogo | ${name}`,
    description: `Catálogo directo de ${name} — Consulta todas las prendas disponibles, tallas, colores y precios.`,
  };
}

export default async function CatalogoPage() {
  const store = await getPublicStoreData();
  const catalogSection = store.sections.find((s) => s.type === 'all_products');

  return (
    <>
      <DirectCatalogView
        products={store.products}
        categories={store.categories}
        settings={store.settings}
        catalogSection={catalogSection}
      />
      <WhatsAppFloat settings={store.settings} hideCatalogLink />
    </>
  );
}
