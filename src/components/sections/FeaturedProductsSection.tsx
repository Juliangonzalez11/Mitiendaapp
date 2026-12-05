'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StoreProduct, StoreSection, StoreSettings } from '@/types/store';
import { ProductCard } from '@/components/ProductCard';
import { getSectionStyle } from '@/lib/sectionTheme';

export function FeaturedProductsSection({
  section,
  products,
  currencySymbol = '$',
  settings,
  onOpenQuickView,
}: {
  section: StoreSection;
  products: StoreProduct[];
  currencySymbol?: string;
  settings?: StoreSettings;
  onOpenQuickView?: (product: StoreProduct) => void;
}) {
  const title = section.title || 'PRODUCTOS DESTACADOS';
  const limit = section.content?.limit || 5;

  const featured = products.filter((p) => p.featured);
  const items = (featured.length > 0 ? featured : products).slice(0, limit);
  if (items.length === 0) return null;

  const cols = items.length >= 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4';
  const { style: sectionStyle } = getSectionStyle(section.content?.bgColor);

  return (
    <section id="seccion-destacados" style={sectionStyle} className="w-full bg-[#FFFFFF] text-[#0A0A0A] py-10 sm:py-14 px-4 sm:px-10 transition-colors">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] sm:text-xs font-extrabold tracking-[0.25em] uppercase">{title}</h2>
          <a
            href="#catalogo-completo"
            className="group inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.22em] uppercase hover:opacity-70"
          >
            <span>{settings?.catalogViewAllLabel || 'Ver todo'}</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        <div className={`grid grid-cols-2 sm:grid-cols-3 ${cols} gap-x-3 gap-y-8 sm:gap-x-5`}>
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currencySymbol={currencySymbol}
              settings={settings}
              onOpenQuickView={onOpenQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
