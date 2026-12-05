'use client';

import React from 'react';
import { MessageCircle } from 'lucide-react';
import { StoreSettings } from '@/types/store';

export function WhatsAppFloat({ settings }: { settings: StoreSettings }) {
  if (!settings.whatsappPhone) return null;

  const openWhatsApp = () => {
    const clean = settings.whatsappPhone.replace(/[^0-9]/g, '');
    const msg =
      settings.whatsappMessage ||
      `Hola! Estuve viendo la tienda *${settings.storeName}* y me gustaría hacer una consulta.`;
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <button
      type="button"
      onClick={openWhatsApp}
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex items-center justify-center gap-2.5 p-3.5 sm:px-5 rounded-full bg-[#25D366] hover:bg-[#1FB955] text-[#FFFFFF] font-bold text-[11px] tracking-[0.15em] uppercase shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
    >
      <MessageCircle className="w-6 h-6 sm:w-5 sm:h-5 fill-[#FFFFFF]" />
      <span className="hidden sm:inline">{settings.whatsappFloatLabel || 'WhatsApp'}</span>
    </button>
  );
}
