'use client';

import React from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { StoreBanner, StoreSection, StoreSettings } from '@/types/store';
import { useAutoSlider } from './useAutoSlider';

interface SlideItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  mobileImageUrl?: string;
  btnText: string;
  btnLink: string;
}

const HEIGHT_CLASS: Record<string, string> = {
  sm: 'min-h-[440px] sm:min-h-[480px]',
  md: 'min-h-[520px] sm:min-h-[560px]',
  lg: 'min-h-[76svh] max-h-[680px] sm:max-h-none sm:min-h-[640px] lg:min-h-[min(760px,calc(100svh-104px))]',
  full: 'min-h-[calc(100svh-90px)] sm:min-h-[calc(100svh-104px)]',
};

export function HeroBannerSection({
  section,
  settings,
  banners = [],
}: {
  section: StoreSection;
  settings: StoreSettings;
  banners?: StoreBanner[];
}) {
  const c = section.content || {};
  const activeBanners = banners.filter((b) => b.active);

  const slides: SlideItem[] =
    activeBanners.length > 0
      ? activeBanners.map((b) => ({
          id: b.id,
          badge: b.badge || c.badgeText || 'KONG STTYLES • COLOMBIA',
          title: b.title || section.title,
          subtitle: b.subtitle || section.subtitle || '',
          imageUrl: b.imageUrl || c.bgImage || '',
          mobileImageUrl: b.mobileImageUrl || b.imageUrl || c.mobileBgImage || '',
          btnText: b.btnText || c.btnText || 'EXPLORAR COLECCIÓN',
          btnLink: b.btnLink || c.btnLink || '#catalogo-completo',
        }))
      : [
          {
            id: section.id,
            badge: c.badgeText || 'KONG STTYLES • COLOMBIA',
            title: section.title || 'ESTILO AUTÉNTICO CON PRESENCIA PROPIA.',
            subtitle: section.subtitle || '',
            imageUrl: c.bgImage || '',
            mobileImageUrl: c.mobileBgImage || c.bgImage || '',
            btnText: c.btnText || 'EXPLORAR COLECCIÓN',
            btnLink: c.btnLink || '#catalogo-completo',
          },
        ];

  const { index, next, prev, goTo, handlers } = useAutoSlider(slides.length, c.autoplaySeconds || 6);
  const slide = slides[index];
  const hasImage = Boolean(slide.imageUrl);

  const openWhatsApp = () => {
    const clean = settings.whatsappPhone.replace(/[^0-9]/g, '');
    const msg =
      settings.whatsappMessage || `Hola! Estoy viendo *${settings.storeName}* y me interesa hacer un pedido.`;
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const heightClass = HEIGHT_CLASS[c.height || 'lg'] || HEIGHT_CLASS.lg;
  const alignRight = c.align === 'right';
  const alignCenter = c.align === 'center';

  const watermark = settings.watermarkText || settings.storeName;
  const nameLen = Math.max(4, watermark.length);
  const watermarkSize = Math.min(24, 100 / (nameLen * 0.72));

  return (
    <section
      aria-label="Portada de la tienda"
      {...handlers}
      className={`relative w-full overflow-hidden bg-[#050505] text-[#FFFFFF] flex flex-col justify-end sm:justify-center select-none ${heightClass}`}
    >
      {/* Fondos */}
      {slides.map((s, idx) => (
        <div
          key={s.id}
          aria-hidden={idx !== index}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === index ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          {s.imageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.imageUrl}
                alt=""
                className="hidden sm:block w-full h-full object-cover object-center grayscale-[30%] contrast-110"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.mobileImageUrl || s.imageUrl}
                alt=""
                className="block sm:hidden w-full h-full object-cover object-top contrast-105"
              />
              {/* En celular dejamos respirar la foto arriba y oscurecemos abajo para el texto; en PC igual que antes */}
              <div
                className={`absolute inset-0 ${
                  alignCenter
                    ? 'bg-[#000000]/55'
                    : alignRight
                    ? 'bg-gradient-to-t from-[#000000]/95 via-[#000000]/45 to-[#000000]/10 sm:bg-gradient-to-l sm:from-[#000000]/90 sm:via-[#000000]/45 sm:to-[#000000]/10'
                    : 'bg-gradient-to-t from-[#000000]/95 via-[#000000]/45 to-[#000000]/10 sm:bg-gradient-to-r sm:from-[#000000]/90 sm:via-[#000000]/45 sm:to-[#000000]/10'
                }`}
              />
              <div className="hidden sm:block absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#000000]/70 to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_28%,_#2b2b2b_0%,_#0d0d0d_55%,_#000000_100%)]" />
          )}
        </div>
      ))}

      {/* Marca de agua gigante: en PC igual que antes; en celular sutil arriba para no estorbar la foto ni los botones */}
      <div
        aria-hidden="true"
        className={`top-5 sm:top-auto sm:bottom-16 absolute pointer-events-none select-none px-4 sm:px-10 w-full ${
          alignRight ? 'left-0 sm:w-[66%]' : 'right-0 sm:w-[66%]'
        } ${alignCenter ? '!w-full !left-0' : ''}`}
        style={{ containerType: 'inline-size' }}
      >
        <p
          className={`font-black uppercase tracking-tighter leading-[0.85] whitespace-nowrap text-center ${
            alignRight ? 'sm:text-left' : 'sm:text-right'
          } ${hasImage ? 'text-[#FFFFFF]/18 sm:text-[#FFFFFF]/45' : 'text-[#FFFFFF]/35 sm:text-[#FFFFFF]'}`}
          style={{ fontSize: `${watermarkSize}cqw` }}
        >
          {watermark}
        </p>
      </div>

      {/* Texto editorial */}
      <div
        className={`relative z-10 w-full max-w-[1400px] mx-auto px-5 sm:px-10 pt-28 sm:pt-14 pb-16 sm:pb-44 flex ${
          alignCenter ? 'justify-center text-center' : alignRight ? 'justify-end text-right' : 'justify-start text-left'
        }`}
      >
        <div className="w-full max-w-[380px] sm:max-w-[400px] space-y-3 sm:space-y-5">
          <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.26em] uppercase text-[#FFFFFF]/85">
            {slide.badge}
          </p>

          <h1 className="text-[28px] leading-[1.03] sm:text-4xl lg:text-[42px] font-black uppercase tracking-tight text-[#FFFFFF] text-balance">
            {slide.title}
          </h1>

          {slide.subtitle && (
            <p className="text-xs sm:text-[13px] text-[#FFFFFF]/80 leading-relaxed line-clamp-3 sm:line-clamp-none">
              {slide.subtitle}
            </p>
          )}

          <div
            className={`pt-2 flex flex-wrap items-center gap-3 ${
              alignCenter ? 'justify-center' : alignRight ? 'justify-end' : ''
            }`}
          >
            <a
              href={slide.btnLink}
              className="group inline-flex items-center justify-between sm:justify-start w-full sm:w-auto gap-4 px-6 py-3.5 bg-[#FFFFFF] text-[#0A0A0A] sm:bg-transparent sm:text-[#FFFFFF] border border-[#FFFFFF] sm:hover:bg-[#FFFFFF] sm:hover:text-[#0A0A0A] text-[11px] font-bold tracking-[0.22em] uppercase transition-colors"
            >
              <span>{slide.btnText}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>

            <button
              type="button"
              onClick={openWhatsApp}
              className="hidden sm:inline-flex items-center gap-2 px-3 py-3.5 text-[#FFFFFF]/80 hover:text-[#FFFFFF] text-[10px] font-semibold tracking-[0.2em] uppercase cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      {/* Datos superiores */}
      <div
        className={`hidden sm:flex absolute top-6 z-10 items-center gap-3 text-[10px] font-medium tracking-[0.2em] uppercase text-[#FFFFFF]/75 ${
          alignRight ? 'left-10' : 'right-10'
        }`}
      >
        <span>EST. {new Date().getFullYear()}</span>
        <span className="w-8 h-px bg-[#FFFFFF]/50" />
        <span>{settings.location || 'COLOMBIA'}</span>
      </div>

      {/* Controles del slider */}
      {slides.length > 1 && (
        <div
          className={`absolute bottom-4 sm:bottom-5 z-20 flex items-center gap-3 sm:gap-4 ${
            alignRight ? 'right-5 sm:right-10' : 'left-5 sm:left-10'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Ir al slide ${idx + 1}`}
                className="py-2 sm:py-3 cursor-pointer group"
              >
                <span
                  className={`block h-[3px] transition-all ${
                    idx === index ? 'w-8 sm:w-10 bg-[#FFFFFF]' : 'w-4 sm:w-5 bg-[#FFFFFF]/35 group-hover:bg-[#FFFFFF]/70'
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="hidden sm:flex items-center gap-1">
            <button
              type="button"
              onClick={prev}
              aria-label="Anterior"
              className="w-8 h-8 border border-[#FFFFFF]/40 hover:bg-[#FFFFFF] hover:text-[#0A0A0A] text-[#FFFFFF] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Siguiente"
              className="w-8 h-8 border border-[#FFFFFF]/40 hover:bg-[#FFFFFF] hover:text-[#0A0A0A] text-[#FFFFFF] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
