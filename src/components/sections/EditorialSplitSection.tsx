'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StoreSection, StoreSettings } from '@/types/store';
import { useAutoSlider } from './useAutoSlider';
import { getSectionStyle } from '@/lib/sectionTheme';

export function EditorialSplitSection({
  section,
  settings,
}: {
  section: StoreSection;
  settings: StoreSettings;
}) {
  const c = section.content || {};
  const badge = c.badgeText || section.subtitle || 'EDICIÓN LIMITADA';
  const title = section.title || 'NUEVA COLECCIÓN';
  const description =
    c.editorialText ||
    `Las últimas referencias de ${settings.storeName}. Unidades limitadas por diseño.`;
  const btnText = c.btnText || 'VER COLECCIÓN';
  const btnLink = c.btnLink || '#catalogo-completo';
  const images = (c.editorialImages && c.editorialImages.length > 0
    ? c.editorialImages
    : [c.editorialImage || '']
  ).filter(Boolean);
  const { index, goTo, handlers } = useAutoSlider(images.length, c.autoplaySeconds || 4);
  const quoteLines = (c.quoteText || 'ACTITUD REAL. ESTILO PROPIO.')
    .split(/(?<=\.)\s+/)
    .filter(Boolean);
  const { style: sectionStyle, isDark } = getSectionStyle(c.bgColor);

  return (
    <section
      style={sectionStyle}
      className="w-full bg-[#F4F4F4] text-[#0A0A0A] overflow-hidden transition-colors"
    >
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-12 items-stretch">
        {/* Left on desktop / Below photo on mobile */}
        <div className="order-2 md:order-none md:col-span-4 px-5 sm:px-10 pt-7 pb-6 md:py-16 flex flex-col justify-center space-y-3.5 md:space-y-4 z-10">
          <p className={`text-[10px] font-semibold tracking-[0.28em] uppercase ${isDark ? 'text-[#FFFFFF]/70' : 'text-[#0A0A0A]/70'}`}>{badge}</p>
          <h2 className="text-[34px] sm:text-[56px] font-black uppercase leading-[0.95] tracking-tight whitespace-pre-line">
            {title}
          </h2>
          <p className={`text-xs sm:text-[13px] leading-relaxed max-w-sm md:max-w-[260px] ${isDark ? 'text-[#FFFFFF]/75' : 'text-[#0A0A0A]/75'}`}>
            {description}
          </p>
          <div className="pt-1 md:pt-2">
            <a
              href={btnLink}
              className={`group inline-flex items-center justify-between md:justify-start w-full md:w-auto gap-6 px-6 py-3.5 text-[11px] font-bold tracking-[0.22em] uppercase transition-colors ${
                isDark
                  ? 'bg-[#FFFFFF] hover:bg-[#E5E5E5] text-[#0A0A0A]'
                  : 'bg-[#0A0A0A] hover:bg-[#000000] text-[#FFFFFF]'
              }`}
            >
              <span>{btnText}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
        </div>

        {/* Center on desktop / Top showcase on mobile */}
        <div
          {...handlers}
          className={`order-1 md:order-none md:col-span-5 relative overflow-hidden aspect-[4/5] sm:aspect-square md:aspect-auto md:min-h-[560px] lg:min-h-[620px] ${
            images.length > 0 ? 'bg-[#EDEDED]' : 'bg-[#0A0A0A]'
          }`}
        >
          {images.length > 0 ? (
            <>
              {images.map((src, idx) => (
                <div
                  key={src + idx}
                  aria-hidden={idx !== index}
                  className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ${
                    idx === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {/* Capa 1: Extensión visual desenfocada suave y luminosa estilo Stories */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover object-center scale-115 select-none pointer-events-none"
                    style={{ filter: 'blur(32px) brightness(1.28) contrast(0.85) saturate(1.1)' }}
                  />
                  {/* Velo luminoso suave para que los lados nunca se vean negros ni apagados */}
                  <div className="absolute inset-0 bg-[#FFFFFF]/30 pointer-events-none" />

                  {/* Capa 2: Fotografía principal nítida, ajustada al 100% de altura sin márgenes vacíos */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt="Lookbook"
                      className="w-full h-full object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.18)]"
                    />
                  </div>
                </div>
              ))}
              {images.length > 1 && (
                <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10 px-4">
                  {images.map((src, idx) => (
                    <button
                      key={src + idx}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Foto ${idx + 1}`}
                      className="py-2 cursor-pointer"
                    >
                      <span
                        className={`block h-[3px] rounded-full shadow-xs transition-all ${
                          idx === index ? 'w-7 sm:w-8 bg-[#FFFFFF]' : 'w-3.5 sm:w-4 bg-[#FFFFFF]/55'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,_#2b2b2b_0%,_#0d0d0d_60%,_#000000_100%)] flex flex-col items-center justify-center text-center p-6">
              <span className="text-[72px] sm:text-[96px] font-black leading-none tracking-tighter text-[#FFFFFF]/90">
                {settings.storeName.slice(0, 1).toUpperCase()}
              </span>
              <span className="mt-3 text-[10px] tracking-[0.35em] uppercase font-semibold text-[#FFFFFF]/70">
                Sube tu foto desde Admin
              </span>
            </div>
          )}
        </div>

        {/* Right on desktop / Compact horizontal manifesto bar on mobile */}
        <div className="order-3 md:order-none md:col-span-3 px-5 sm:px-10 py-5 md:py-16 border-t border-[#0A0A0A]/10 md:border-t-0 flex flex-row md:flex-col items-center md:items-start justify-between md:justify-center text-left gap-4 md:space-y-4 z-10">
          <div>
            {quoteLines.map((line, i) => (
              <p
                key={i}
                className="text-[10px] sm:text-xs font-extrabold tracking-[0.2em] sm:tracking-[0.25em] uppercase leading-[1.8] sm:leading-[1.9]"
              >
                {line}
              </p>
            ))}
          </div>
          <div className={`hidden md:block w-10 h-px ${isDark ? 'bg-[#FFFFFF]' : 'bg-[#0A0A0A]'}`} />
          <p className={`script-font text-2xl sm:text-4xl -rotate-6 origin-center md:origin-left shrink-0 ${isDark ? 'text-[#FFFFFF]' : 'text-[#0A0A0A]'}`}>
            {c.signatureText || settings.storeName}
          </p>
        </div>
      </div>
    </section>
  );
}
