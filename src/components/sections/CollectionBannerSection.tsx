'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StoreSection, StoreSettings } from '@/types/store';
import { getSectionStyle } from '@/lib/sectionTheme';

export function CollectionBannerSection({
  section,
  settings,
}: {
  section: StoreSection;
  settings: StoreSettings;
}) {
  const c = section.content || {};
  const title = section.title || 'EDICIÓN LIMITADA';
  const subtitle = section.subtitle || 'Piezas exclusivas disponibles hasta agotar existencias.';
  const btnText = c.btnText || 'VER COLECCIÓN';
  const btnLink = c.btnLink || '#catalogo-completo';
  const { style: sectionStyle } = getSectionStyle(c.bgColor);

  return (
    <section style={sectionStyle} className="relative w-full bg-[#050505] text-[#FFFFFF] py-20 sm:py-28 px-4 sm:px-10 overflow-hidden transition-colors">
      {c.bgImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.bgImage} alt="" className="absolute inset-0 w-full h-full object-cover grayscale-[35%] opacity-60" />
          <div className="absolute inset-0 bg-[#000000]/55" />
        </>
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_20%,_#2b2b2b_0%,_#0d0d0d_60%,_#000000_100%)]" />
      )}

      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-4">
        <p className="text-[10px] font-medium tracking-[0.3em] uppercase text-[#FFFFFF]/80">
          {settings.storeName} • Archivo
        </p>
        <h2 className="text-4xl sm:text-6xl font-black uppercase leading-[0.95] tracking-tight">{title}</h2>
        <p className="text-xs sm:text-[13px] text-[#FFFFFF]/80 max-w-md mx-auto leading-relaxed">{subtitle}</p>
        <div className="pt-3">
          <a
            href={btnLink}
            className="group inline-flex items-center gap-5 px-6 py-3.5 border border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#0A0A0A] text-[11px] font-bold tracking-[0.22em] uppercase transition-colors"
          >
            <span>{btnText}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </section>
  );
}
