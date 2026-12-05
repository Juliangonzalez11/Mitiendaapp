'use client';

import React from 'react';
import { StoreSection, StoreSettings } from '@/types/store';
import { getSectionStyle } from '@/lib/sectionTheme';

export function MarqueeStripSection({
  section,
  settings,
}: {
  section: StoreSection;
  settings: StoreSettings;
}) {
  const text = (section.content?.marqueeText || `${settings.storeName} • NUEVA COLECCIÓN • ENVÍOS A TODO EL PAÍS • PIDE POR WHATSAPP`).trim();
  const items = text.split(/\s*[•|]\s*/).filter(Boolean);
  if (items.length === 0) return null;
  const { style: sectionStyle, isDark } = getSectionStyle(section.content?.bgColor);
  const dotColor = section.content?.bgColor && !isDark ? 'bg-[#0A0A0A]' : 'bg-[#FFFFFF]';

  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key !== 'a'}>
      {items.map((it, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 sm:px-10 text-[11px] sm:text-xs font-extrabold tracking-[0.3em] uppercase whitespace-nowrap">
            {it}
          </span>
          <span className={`w-1.5 h-1.5 rotate-45 ${dotColor}`} />
        </span>
      ))}
    </div>
  );

  return (
    <section style={sectionStyle} className="w-full bg-[#0A0A0A] text-[#FFFFFF] py-3.5 overflow-hidden border-y border-[#FFFFFF]/10 group transition-colors">
      <div className="flex w-max animate-[marquee_32s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
        {row('a')}
        {row('b')}
        {row('c')}
        {row('d')}
      </div>
    </section>
  );
}
