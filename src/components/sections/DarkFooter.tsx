'use client';

import React from 'react';
import {
  ArrowUpRight,
  Globe,
  Mail,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { StoreSettings } from '@/types/store';

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3Z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V5c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.6v8h3.2Z" />
    </svg>
  );
}

export function DarkFooter({ settings }: { settings: StoreSettings }) {
  const monogram = settings.storeName.slice(0, 1).toUpperCase();

  const openWhatsApp = () => {
    const clean = settings.whatsappPhone.replace(/[^0-9]/g, '');
    const msg =
      settings.whatsappMessage || `Hola! Me gustaría hacer una consulta en la tienda *${settings.storeName}*.`;
    window.open(`https://wa.me/${clean}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const virtualBadge =
    settings.virtualStoreBadge || 'TIENDA 100% VIRTUAL • SIN PUNTO FÍSICO';
  const headline =
    settings.footerHeadline || 'MODA COLOMBIANA.\nESTILO QUE PERDURA.';
  const description =
    settings.footerDescription ||
    'Operamos de forma 100% virtual con envíos seguros a toda Colombia. Compra fácil, recibe asesoría de tallas al instante y paga con total confianza.';
  const socialTitle = settings.footerSocialTitle || 'CONECTA CON NOSOTROS';
  const socialSubtitle =
    settings.footerSocialSubtitle ||
    'Síguenos en redes para ver nuevos ingresos, tallas disponibles y promociones.';
  const whatsappText = settings.footerWhatsappText || 'Atención directa por WhatsApp';
  const shippingText =
    settings.footerShippingText || `${settings.location || 'Colombia'} • Envíos a todo el país`;
  const copyrightText = settings.footerCopyright || 'Todos los derechos reservados.';

  const socialCards = [
    settings.instagramUrl
      ? {
          key: 'instagram',
          name: 'Instagram',
          handle: settings.instagramHandle || '@kongsttyles',
          href: settings.instagramUrl,
          icon: <InstagramIcon className="w-5 h-5" />,
          accent: 'hover:border-[#E1306C]/70 hover:bg-[#E1306C]/10',
        }
      : null,
    settings.tiktokUrl
      ? {
          key: 'tiktok',
          name: 'TikTok',
          handle: settings.tiktokHandle || '@kongsttyles',
          href: settings.tiktokUrl,
          icon: <TikTokIcon className="w-5 h-5" />,
          accent: 'hover:border-[#25F4EE]/70 hover:bg-[#25F4EE]/10',
        }
      : null,
    settings.facebookUrl
      ? {
          key: 'facebook',
          name: 'Facebook',
          handle: settings.facebookHandle || settings.storeName,
          href: settings.facebookUrl,
          icon: <FacebookIcon className="w-5 h-5" />,
          accent: 'hover:border-[#1877F2]/70 hover:bg-[#1877F2]/10',
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string;
    name: string;
    handle: string;
    href: string;
    icon: React.ReactNode;
    accent: string;
  }>;

  return (
    <footer id="contacto" className="w-full bg-[#070707] text-[#FFFFFF] border-t border-[#FFFFFF]/10 pt-14 pb-24 sm:pb-10 px-5 sm:px-10">
      <div className="max-w-[1400px] mx-auto space-y-12">
        {/* Top Banner: 100% Virtual Store Pill + Quick Trust Pills */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-[#FFFFFF]/10">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#FFFFFF]/8 border border-[#FFFFFF]/15 w-fit">
            <Globe className="w-4 h-4 text-[#25D366] shrink-0" />
            <span className="text-[10px] sm:text-[11px] font-extrabold tracking-[0.2em] uppercase text-[#FFFFFF]">
              {virtualBadge}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#FFFFFF]/70 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <PackageCheck className="w-4 h-4 text-[#FFFFFF]/60" />
              {settings.footerTrust1 || 'Envíos nacionales'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#FFFFFF]/60" />
              {settings.footerTrust2 || 'Compra segura por WhatsApp'}
            </span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Col 1: Brand + Manifesto */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              {settings.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logoUrl}
                  alt={settings.storeName}
                  className="h-10 w-auto max-w-[130px] object-contain"
                />
              ) : (
                <span className="text-4xl font-black leading-none tracking-tighter">{monogram}</span>
              )}
              <span className="h-8 w-px bg-[#FFFFFF]/25" />
              <span className="text-xs sm:text-sm font-bold tracking-[0.35em] uppercase">
                {settings.storeName}
              </span>
            </div>

            <p className="text-xs font-extrabold tracking-[0.22em] uppercase leading-[1.8] text-[#FFFFFF] whitespace-pre-line">
              {headline}
            </p>

            <p className="text-xs sm:text-[13px] text-[#FFFFFF]/65 leading-relaxed max-w-sm">
              {description}
            </p>

            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="inline-flex items-center gap-2 text-xs text-[#FFFFFF]/75 hover:text-[#FFFFFF] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>{settings.contactEmail}</span>
              </a>
            )}
          </div>

          {/* Col 2: Quick Store Navigation */}
          <div className="lg:col-span-3 space-y-4">
            <p className="text-[10px] font-extrabold tracking-[0.28em] uppercase text-[#FFFFFF]/50">
              {settings.footerNavTitle || 'EXPLORAR TIENDA'}
            </p>
            <nav className="flex flex-col gap-2.5">
              {[
                { label: settings.navStoreLabel || 'Catálogo completo', id: 'catalogo-completo' },
                { label: settings.navFeaturedLabel || 'Prendas destacadas', id: 'seccion-destacados' },
                { label: settings.navCategoriesLabel || 'Categorías', id: 'seccion-categorias' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className="group inline-flex items-center justify-between text-left text-xs font-bold tracking-[0.12em] uppercase text-[#FFFFFF]/80 hover:text-[#FFFFFF] py-1.5 border-b border-[#FFFFFF]/10 hover:border-[#FFFFFF]/35 transition-colors cursor-pointer"
                >
                  <span>{item.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </button>
              ))}
            </nav>
          </div>

          {/* Col 3: Interactive Social Media & WhatsApp Section */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#25D366]" />
              <p className="text-[10px] font-extrabold tracking-[0.28em] uppercase text-[#FFFFFF]/85">
                {socialTitle}
              </p>
            </div>
            <p className="text-xs text-[#FFFFFF]/60 leading-relaxed">{socialSubtitle}</p>

            {/* Interactive Social Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {/* WhatsApp Interactive Card (always available) */}
              <button
                type="button"
                onClick={openWhatsApp}
                className="group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 hover:border-[#25D366] text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#25D366] text-[#FFFFFF] flex items-center justify-center shrink-0 shadow-md shadow-[#25D366]/25">
                    <MessageCircle className="w-5 h-5 fill-[#FFFFFF]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black uppercase tracking-wider text-[#FFFFFF]">WhatsApp</p>
                    <p className="text-[11px] text-[#FFFFFF]/75 truncate">{whatsappText}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#25D366] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>

              {socialCards.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#FFFFFF]/5 border border-[#FFFFFF]/12 text-left transition-all duration-200 hover:-translate-y-0.5 ${s.accent}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#FFFFFF]/10 text-[#FFFFFF] flex items-center justify-center shrink-0">
                      {s.icon}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-black uppercase tracking-wider text-[#FFFFFF]">{s.name}</p>
                      <p className="text-[11px] text-[#FFFFFF]/70 truncate">{s.handle}</p>
                    </div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#FFFFFF]/60 shrink-0 group-hover:text-[#FFFFFF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 border-t border-[#FFFFFF]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] tracking-[0.2em] uppercase text-[#FFFFFF]/55 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} {settings.storeName}. {copyrightText}
          </p>
          <p>{shippingText}</p>
        </div>
      </div>
    </footer>
  );
}
