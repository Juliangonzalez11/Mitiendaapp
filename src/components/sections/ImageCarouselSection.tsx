'use client';

import React from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { StoreSection } from '@/types/store';
import { useAutoSlider } from './useAutoSlider';
import { getSectionStyle } from '@/lib/sectionTheme';

const HEIGHT_CLASS: Record<string, string> = {
  sm: 'h-[240px] sm:h-[340px] lg:h-[380px]',
  md: 'h-[300px] sm:h-[420px] lg:h-[500px]',
  lg: 'h-[360px] sm:h-[500px] lg:h-[620px]',
  full: 'h-[70svh] min-h-[360px]',
};

export function ImageCarouselSection({ section }: { section: StoreSection }) {
  const c = section.content || {};
  const slides = (c.slides || []).filter((s) => s.imageUrl);
  const { index, next, prev, goTo, handlers } = useAutoSlider(slides.length, c.autoplaySeconds || 5);

  if (slides.length === 0) return null;

  const heightClass = HEIGHT_CLASS[c.height || 'md'] || HEIGHT_CLASS.md;
  const showHeader = Boolean(section.title) && section.title !== 'GALERÍA';
  const { style: sectionStyle } = getSectionStyle(c.bgColor);

  return (
    <section style={sectionStyle} className="w-full bg-[#FFFFFF] text-[#0A0A0A] py-5 sm:py-7 px-4 sm:px-10 transition-colors">
      <div className="max-w-[1400px] mx-auto space-y-4">
        {showHeader && (
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-[11px] sm:text-xs font-extrabold tracking-[0.25em] uppercase">{section.title}</h2>
              {section.subtitle && <p className="text-xs text-[#0A0A0A]/60 mt-1">{section.subtitle}</p>}
            </div>
            {slides.length > 1 && (
              <span className="text-[10px] font-semibold tracking-[0.25em] uppercase tabular-nums">
                {String(index + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
            )}
          </div>
        )}

        <div
          {...handlers}
          className={`relative w-full overflow-hidden bg-[#0A0A0A] select-none ${heightClass}`}
        >
          {slides.map((s, idx) => {
            const clickable = Boolean(s.btnLink) && !s.btnText;
            const Wrapper = clickable ? 'a' : 'div';
            return (
              <Wrapper
                key={s.id}
                {...(clickable ? { href: s.btnLink } : {})}
                aria-hidden={idx !== index}
                className={`absolute inset-0 block transition-opacity duration-1000 ${
                  idx === index ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.imageUrl}
                  alt={s.title || ''}
                  className="hidden sm:block w-full h-full object-cover"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={s.mobileImageUrl || s.imageUrl}
                  alt={s.title || ''}
                  className="block sm:hidden w-full h-full object-cover"
                />

                {(s.title || s.subtitle || s.btnText) && (
                  <>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#000000]/80 via-[#000000]/20 to-transparent" />
                    <div className="absolute left-5 right-5 sm:left-10 bottom-12 sm:bottom-14 max-w-xl text-[#FFFFFF] space-y-2">
                      {s.title && (
                        <h3 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-[1.02] text-balance">
                          {s.title}
                        </h3>
                      )}
                      {s.subtitle && <p className="text-xs sm:text-sm text-[#FFFFFF]/85">{s.subtitle}</p>}
                      {s.btnText && (
                        <a
                          href={s.btnLink || '#catalogo-completo'}
                          className="group mt-2 inline-flex items-center gap-4 px-5 py-3 border border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#0A0A0A] text-[10px] font-bold tracking-[0.22em] uppercase transition-colors"
                        >
                          <span>{s.btnText}</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </a>
                      )}
                    </div>
                  </>
                )}
              </Wrapper>
            );
          })}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label="Anterior"
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#0A0A0A] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Siguiente"
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 bg-[#FFFFFF]/90 hover:bg-[#FFFFFF] text-[#0A0A0A] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="absolute bottom-3 sm:bottom-4 left-0 right-0 z-20 flex justify-center gap-1.5">
                {slides.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Ir al slide ${idx + 1}`}
                    className="py-2 cursor-pointer group"
                  >
                    <span
                      className={`block h-[3px] transition-all ${
                        idx === index ? 'w-10 bg-[#FFFFFF]' : 'w-5 bg-[#FFFFFF]/45 group-hover:bg-[#FFFFFF]/80'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
