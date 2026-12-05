'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MessageCircle, LayoutGrid, X, ArrowUpRight } from 'lucide-react';
import { StoreSettings } from '@/types/store';
import { cleanWhatsAppPhone } from '@/lib/whatsappOrder';

export function WhatsAppFloat({
  settings,
  hideCatalogLink = false,
}: {
  settings: StoreSettings;
  hideCatalogLink?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [menuOpen]);

  if (!settings.whatsappPhone) return null;

  const openWhatsApp = () => {
    const clean = cleanWhatsAppPhone(settings.whatsappPhone);
    const msg =
      settings.whatsappMessage ||
      `Hola! Estuve viendo la tienda *${settings.storeName}* y me gustaría hacer una consulta.`;
    setMenuOpen(false);
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleMainClick = () => {
    if (hideCatalogLink) {
      openWhatsApp();
    } else {
      setMenuOpen((v) => !v);
    }
  };

  return (
    <div ref={containerRef} className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      {menuOpen && !hideCatalogLink && (
        <div
          role="menu"
          className="w-64 bg-[#FFFFFF] text-[#0A0A0A] border border-[#0A0A0A]/15 shadow-2xl p-2 space-y-1.5 animate-[fadeIn_0.15s_ease-out]"
        >
          <div className="px-2.5 py-1.5 border-b border-[#0A0A0A]/10 flex items-center justify-between">
            <span className="text-[10px] font-black tracking-[0.2em] uppercase text-[#0A0A0A]/60">
              ¿Qué deseas hacer?
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="p-0.5 text-[#0A0A0A]/50 hover:text-[#0A0A0A] cursor-pointer"
              aria-label="Cerrar menú"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={openWhatsApp}
            className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 bg-[#25D366] hover:bg-[#1FB955] text-[#FFFFFF] text-xs font-black tracking-wide transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 fill-[#FFFFFF]" />
              <span>Contactar por WhatsApp</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <Link
            href="/catalogo"
            onClick={() => setMenuOpen(false)}
            className="w-full flex items-center justify-between gap-2.5 px-3 py-2.5 bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF] text-xs font-black tracking-wide transition-colors"
          >
            <span className="flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" />
              <span>Consultar el catálogo</span>
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      <button
        type="button"
        onClick={handleMainClick}
        aria-label="Contactar por WhatsApp"
        aria-expanded={!hideCatalogLink ? menuOpen : undefined}
        className="flex items-center justify-center gap-2.5 p-3.5 sm:px-5 rounded-full bg-[#25D366] hover:bg-[#1FB955] text-[#FFFFFF] font-bold text-[11px] tracking-[0.15em] uppercase shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
      >
        {menuOpen && !hideCatalogLink ? (
          <X className="w-6 h-6 sm:w-5 sm:h-5" />
        ) : (
          <MessageCircle className="w-6 h-6 sm:w-5 sm:h-5 fill-[#FFFFFF]" />
        )}
        <span className="hidden sm:inline">{settings.whatsappFloatLabel || 'WhatsApp'}</span>
      </button>
    </div>
  );
}
