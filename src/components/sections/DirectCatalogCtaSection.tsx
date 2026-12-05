'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { StoreSection } from '@/types/store';
import { getSectionStyle } from '@/lib/sectionTheme';

export function DirectCatalogCtaSection({ section }: { section: StoreSection }) {
  const c = section.content || {};
  const badge = c.badgeText || 'ACCESO RÁPIDO';
  const title = section.title || 'CATÁLOGO DIRECTO';
  const subtitle =
    section.subtitle ||
    'Consulta todas las prendas disponibles, tallas y precios en una vista directa y sin distracciones.';
  const btnText = c.btnText || 'CATÁLOGO DIRECTO';
  const btnLink = c.btnLink || '/catalogo';
  const { style: sectionStyle, isDark } = getSectionStyle(c.bgColor);

  return (
    <section
      style={sectionStyle}
      className="w-full bg-[#F4F4F4] text-[#0A0A0A] py-6 sm:py-8 px-4 sm:px-10 border-y border-[#0A0A0A]/10 transition-colors"
    >
      <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1 max-w-xl">
          <p
            className={`text-[10px] font-bold tracking-[0.26em] uppercase ${
              isDark ? 'text-[#FFFFFF]/65' : 'text-[#0A0A0A]/60'
            }`}
          >
            {badge}
          </p>
          <h2 className="text-lg sm:text-2xl font-black uppercase tracking-tight leading-tight">
            {title}
          </h2>
          {subtitle && (
            <p
              className={`text-xs leading-relaxed ${
                isDark ? 'text-[#FFFFFF]/75' : 'text-[#0A0A0A]/70'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        <Link
          href={btnLink}
          className={`group inline-flex items-center justify-center gap-3 px-6 py-3.5 text-[11px] font-bold tracking-[0.2em] uppercase transition-all shrink-0 w-full sm:w-auto ${
            isDark
              ? 'bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#0A0A0A]'
              : 'bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{btnText}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
