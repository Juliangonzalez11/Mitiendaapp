'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ProductCategory, StoreSection, StoreSettings } from '@/types/store';
import { getSectionStyle } from '@/lib/sectionTheme';

export function CategoriesGridSection({
  section,
  categories,
  settings,
  onSelectCategory,
}: {
  section?: StoreSection;
  categories: ProductCategory[];
  settings?: StoreSettings;
  onSelectCategory?: (id: string) => void;
}) {
  const active = categories.filter((c) => c.active);
  if (active.length === 0) return null;
  const { style: sectionStyle } = getSectionStyle(section?.content?.bgColor);

  const gridClass =
    active.length === 1
      ? 'grid-cols-1'
      : active.length === 2
      ? 'grid-cols-2'
      : active.length === 3
      ? 'grid-cols-2 md:grid-cols-3'
      : 'grid-cols-2 md:grid-cols-4';

  const select = (id: string) => {
    onSelectCategory?.(id);
    document.getElementById('catalogo-completo')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="seccion-categorias" style={sectionStyle} className="w-full bg-[#FFFFFF] py-5 sm:py-7 px-4 sm:px-10 transition-colors">
      <div className="max-w-[1400px] mx-auto">
        <div className={`grid ${gridClass} gap-3 sm:gap-4`}>
          {active.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => select(cat.id)}
              className={`group relative overflow-hidden bg-[#0A0A0A] text-left cursor-pointer ${
                active.length === 1 ? 'h-52 sm:h-64' : 'aspect-[4/3] sm:aspect-[5/4]'
              }`}
            >
              {cat.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="absolute inset-0 w-full h-full object-cover grayscale-[30%] opacity-90 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700"
                />
              ) : (
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,_#2a2a2a_0%,_#0d0d0d_60%,_#000000_100%)] flex items-center justify-end pr-5">
                  <span className="text-[90px] sm:text-[130px] font-black leading-none tracking-tighter text-[#FFFFFF]/[0.07] group-hover:text-[#FFFFFF]/[0.12] transition-colors">
                    {cat.name.slice(0, 1).toUpperCase()}
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/85 via-[#000000]/15 to-transparent" />

              <div className="absolute left-4 bottom-4 sm:left-5 sm:bottom-5 right-4">
                <h3 className="text-[11px] sm:text-xs font-extrabold tracking-[0.22em] uppercase text-[#FFFFFF]">
                  {cat.name}
                </h3>
                <span className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-medium text-[#FFFFFF]/80 group-hover:text-[#FFFFFF] group-hover:gap-2.5 transition-all">
                  <span>{settings?.categoryCtaLabel || 'Ver ahora'}</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
