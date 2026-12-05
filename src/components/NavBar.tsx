'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag, Search, User, ShieldCheck, Menu, X, ArrowUpRight } from 'lucide-react';
import { ProductCategory, StoreSettings } from '@/types/store';
import { useCart } from '@/context/CartContext';
import { LogoutButton } from '@/components/LogoutButton';

interface NavBarProps {
  storeName?: string;
  logoUrl?: string;
  categories?: ProductCategory[];
  isAdmin?: boolean;
  settings?: StoreSettings;
}

export function NavBar({
  storeName = 'Kong sttyles',
  logoUrl,
  categories = [],
  isAdmin = false,
  settings,
}: NavBarProps) {
  const { totalCount, setIsOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navHome = settings?.navHomeLabel || 'Inicio';
  const navStore = settings?.navStoreLabel || 'Tienda';
  const navCategories = settings?.navCategoriesLabel || 'Categorías';
  const navFeatured = settings?.navFeaturedLabel || 'Destacadas';
  const navContact = settings?.navContactLabel || 'Contacto';

  const monogram = storeName.slice(0, 1).toUpperCase();
  const hasCategories = categories.filter((c) => c.active).length > 0;

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const linkClass =
    'text-[11px] font-semibold tracking-[0.22em] uppercase text-[#FFFFFF]/70 hover:text-[#FFFFFF] transition-colors cursor-pointer pb-1 border-b border-transparent hover:border-[#FFFFFF]/60';

  return (
    <nav className="sticky top-0 z-40 bg-[#0A0A0A] text-[#FFFFFF] border-b border-[#FFFFFF]/10">
      <div className="max-w-[1400px] mx-auto px-3.5 sm:px-10 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Menu + Brand */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-1.5 -ml-1 text-[#FFFFFF] cursor-pointer"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt={storeName} className="h-7 sm:h-8 w-auto max-w-[120px] object-contain" />
            ) : (
              <span className="text-[22px] sm:text-[28px] leading-none font-black tracking-tighter text-[#FFFFFF]">
                {monogram}
              </span>
            )}
            <span className="inline-block h-4 sm:h-5 w-px bg-[#FFFFFF]/25" />
            <span className="text-[10px] sm:text-xs font-bold tracking-[0.22em] sm:tracking-[0.38em] uppercase text-[#FFFFFF] truncate">
              {storeName}
            </span>
          </Link>
        </div>

        {/* Center: Desktop Links */}
        <div className="hidden md:flex items-center gap-10">
          <Link href="/" className={`${linkClass} !text-[#FFFFFF] !border-[#FFFFFF]`}>
            {navHome}
          </Link>
          <button type="button" onClick={() => scrollTo('catalogo-completo')} className={linkClass}>
            {navStore}
          </button>
          {hasCategories && (
            <button type="button" onClick={() => scrollTo('seccion-categorias')} className={linkClass}>
              {navCategories}
            </button>
          )}
          <button type="button" onClick={() => scrollTo('seccion-destacados')} className={linkClass}>
            {navFeatured}
          </button>
          <button type="button" onClick={() => scrollTo('contacto')} className={linkClass}>
            {navContact}
          </button>
        </div>

        {/* Right: Icons */}
        <div className="flex items-center gap-0.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={() => scrollTo('catalogo-completo')}
            className="p-2 text-[#FFFFFF]/80 hover:text-[#FFFFFF] cursor-pointer"
            aria-label="Buscar"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>

          <Link
            href={isAdmin ? '/admin' : '/admin/login'}
            className="p-2 text-[#FFFFFF]/80 hover:text-[#FFFFFF] cursor-pointer"
            aria-label="Acceso administrador"
            title={isAdmin ? 'Panel de Administración' : 'Acceso Administrador'}
          >
            {isAdmin ? <ShieldCheck className="w-[18px] h-[18px]" /> : <User className="w-[18px] h-[18px]" />}
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="relative p-2 text-[#FFFFFF]/90 hover:text-[#FFFFFF] cursor-pointer"
            aria-label="Carrito de compras"
          >
            <ShoppingBag className="w-[18px] h-[18px]" />
            {totalCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#FFFFFF] text-[#0A0A0A] text-[9px] font-black flex items-center justify-center leading-none">
                {totalCount}
              </span>
            )}
          </button>

          {isAdmin && (
            <div className="hidden sm:flex items-center pl-2">
              <LogoutButton />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Editorial Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0A0A0A] border-t border-[#FFFFFF]/15 px-5 py-5 flex flex-col gap-1 shadow-2xl">
          {[
            { label: navStore, id: 'catalogo-completo' },
            { label: navFeatured, id: 'seccion-destacados' },
            ...(hasCategories ? [{ label: navCategories, id: 'seccion-categorias' }] : []),
            { label: navContact, id: 'contacto' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollTo(item.id)}
              className="flex items-center justify-between py-3.5 text-xs font-bold tracking-[0.22em] uppercase text-[#FFFFFF]/90 border-b border-[#FFFFFF]/10 cursor-pointer"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="w-4 h-4 text-[#FFFFFF]/50" />
            </button>
          ))}

          {isAdmin && (
            <div className="pt-4 flex items-center justify-between">
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[11px] font-bold tracking-[0.2em] uppercase text-[#FFFFFF]/80 underline"
              >
                Ir al Panel Admin
              </Link>
              <LogoutButton />
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
