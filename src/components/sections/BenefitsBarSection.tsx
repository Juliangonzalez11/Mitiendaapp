'use client';

import React from 'react';
import { Truck, ShieldCheck, RefreshCw, MessageCircle, Leaf } from 'lucide-react';
import { StoreSection } from '@/types/store';
import { getSectionStyle } from '@/lib/sectionTheme';

export function BenefitsBarSection({ section }: { section: StoreSection }) {
  const c = section.content || {};
  const { style: sectionStyle, isDark } = getSectionStyle(c.bgColor);
  const benefits =
    c.benefits && c.benefits.length > 0
      ? c.benefits
      : [
          { icon: 'truck', title: 'ENVÍOS NACIONALES', description: 'Despachos seguros a todo el país' },
          { icon: 'shield', title: 'ALTO GRAMAJE', description: 'Algodón premium y costuras firmes' },
          { icon: 'message', title: 'ATENCIÓN WHATSAPP', description: 'Compra rápida y asesoría de tallas' },
          { icon: 'leaf', title: 'GARANTÍA REAL', description: 'Recibes exactamente lo que pides' },
        ];

  const renderIcon = (name: string) => {
    const cls = `w-5 h-5 sm:w-6 sm:h-6 stroke-[1.5] sm:stroke-[1.4] shrink-0 ${isDark ? 'text-[#FFFFFF]' : 'text-[#0A0A0A]'}`;
    switch (name) {
      case 'truck':
        return <Truck className={cls} />;
      case 'shield':
        return <ShieldCheck className={cls} />;
      case 'message':
        return <MessageCircle className={cls} />;
      case 'refresh':
        return <RefreshCw className={cls} />;
      default:
        return <Leaf className={cls} />;
    }
  };

  return (
    <section style={sectionStyle} className="w-full bg-[#FFFFFF] sm:py-9 sm:px-10 border-y border-[#0A0A0A]/10 transition-colors">
      <div className="max-w-[1400px] mx-auto grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-x-0 lg:divide-y-0 divide-[#0A0A0A]/10 sm:gap-x-4 sm:gap-y-6">
        {benefits.map((b, i) => (
          <div
            key={i}
            className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3.5 p-4 sm:p-0 lg:justify-center"
          >
            {renderIcon(b.icon)}
            <div className="min-w-0">
              <h4 className={`text-[10px] font-extrabold tracking-[0.16em] sm:tracking-[0.18em] uppercase leading-tight ${isDark ? 'text-[#FFFFFF]' : 'text-[#0A0A0A]'}`}>
                {b.title}
              </h4>
              <p className={`text-[10px] mt-0.5 leading-snug ${isDark ? 'text-[#FFFFFF]/65' : 'text-[#0A0A0A]/60'}`}>{b.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
