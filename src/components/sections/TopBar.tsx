'use client';

import React, { useEffect, useState } from 'react';
import { StoreSettings } from '@/types/store';

export function TopBar({ settings }: { settings: StoreSettings }) {
  // Varios anuncios separados por "|" rotan solos cada 4 segundos
  const messages = (settings.announcement || 'ENVÍOS A TODO EL PAÍS • PIDE POR WHATSAPP')
    .split('|')
    .map((m) => m.trim())
    .filter(Boolean);

  const [i, setI] = useState(0);

  useEffect(() => {
    if (messages.length <= 1) return;
    const t = setInterval(() => setI((p) => (p + 1) % messages.length), 4000);
    return () => clearInterval(t);
  }, [messages.length]);

  const current = messages[i % messages.length];

  return (
    <div className="w-full bg-[#050505] text-[#FFFFFF] text-[9px] sm:text-[10px] tracking-[0.2em] uppercase font-medium py-2 px-4 sm:px-10 flex items-center justify-between gap-4 border-b border-[#FFFFFF]/10">
      <span key={current} className="truncate animate-[fadeIn_0.6s_ease-out]">
        {current}
      </span>
      <span className="hidden sm:inline shrink-0">
        {settings.location || 'COLOMBIA'} / {settings.currencyLabel || (settings.currencySymbol === '$' ? 'COP' : settings.currencySymbol)}
      </span>
    </div>
  );
}
