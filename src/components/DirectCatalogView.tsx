'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowLeft } from 'lucide-react';
import { ProductCategory, StoreProduct, StoreSection, StoreSettings } from '@/types/store';
import { useCart } from '@/context/CartContext';
import { AllProductsSection } from '@/components/sections/AllProductsSection';
import { ProductQuickView } from '@/components/ProductQuickView';

interface DirectCatalogViewProps {
  products: StoreProduct[];
  categories: ProductCategory[];
  settings: StoreSettings;
  catalogSection?: StoreSection;
}

export function DirectCatalogView({
  products,
  categories,
  settings,
  catalogSection,
}: DirectCatalogViewProps) {
  const { totalCount, setIsOpen } = useCart();
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');

  const section: StoreSection = catalogSection ?? {
    id: 'direct-catalog',
    type: 'all_products',
    name: 'Catálogo Directo',
    title: 'CATÁLOGO',
    subtitle: 'Toca cualquier prenda para ver detalles, elegir talla y pedir por WhatsApp.',
    active: true,
    order: 1,
    content: {},
  };

  const monogram = settings.storeName.slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0A0A0A]">
      {/* Minimalist Direct Catalog Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A] text-[#FFFFFF] border-b border-[#FFFFFF]/10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-10 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {settings.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.logoUrl}
                alt={settings.storeName}
                className="h-7 w-auto max-w-[110px] object-contain"
              />
            ) : (
              <span className="text-xl font-black tracking-tighter leading-none">{monogram}</span>
            )}
            <span className="h-4 w-px bg-[#FFFFFF]/25" />
            <span className="text-[10px] sm:text-xs font-bold tracking-[0.25em] uppercase truncate">
              {settings.storeName}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] uppercase text-[#FFFFFF]/70 hover:text-[#FFFFFF] transition-colors px-2 py-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Inicio</span>
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="relative p-2 text-[#FFFFFF]/90 hover:text-[#FFFFFF] cursor-pointer"
              aria-label="Carrito de compras"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {totalCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#FFFFFF] text-[#0A0A0A] text-[9px] font-black flex items-center justify-center leading-none">
                  {totalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Catalog Content Only */}
      <main className="flex-1 w-full">
        <AllProductsSection
          section={section}
          products={products}
          categories={categories}
          currencySymbol={settings.currencySymbol}
          settings={settings}
          showDescription={true}
          onOpenQuickView={setQuickViewProduct}
          activeCategoryId={activeCategoryId}
          onSelectCategory={setActiveCategoryId}
        />
      </main>

      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          currencySymbol={settings.currencySymbol}
          whatsappPhone={settings.whatsappPhone}
          storeName={settings.storeName}
          settings={settings}
        />
      )}
    </div>
  );
}
