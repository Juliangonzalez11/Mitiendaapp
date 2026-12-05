'use client';

import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { ProductCategory, StoreProduct, StoreSection, StoreSettings } from '@/types/store';
import { ProductCard } from '@/components/ProductCard';
import { getSectionStyle } from '@/lib/sectionTheme';

export function AllProductsSection({
  section,
  products,
  categories,
  currencySymbol = '$',
  settings,
  showDescription = false,
  onOpenQuickView,
  activeCategoryId = 'all',
  onSelectCategory,
}: {
  section: StoreSection;
  products: StoreProduct[];
  categories: ProductCategory[];
  currencySymbol?: string;
  settings?: StoreSettings;
  showDescription?: boolean;
  onOpenQuickView?: (product: StoreProduct) => void;
  activeCategoryId?: string;
  onSelectCategory?: (id: string) => void;
}) {
  const [q, setQ] = useState('');
  const [localCat, setLocalCat] = useState<string>(activeCategoryId);
  const [sort, setSort] = useState<'default' | 'price-asc' | 'price-desc' | 'name'>('default');

  const currentCat = onSelectCategory ? activeCategoryId : localCat;
  const setCat = (id: string) => (onSelectCategory ? onSelectCategory(id) : setLocalCat(id));

  const title = section.title || 'CATÁLOGO OFICIAL';
  const subtitle =
    section.subtitle || 'Toca cualquier prenda para verla en grande, revisar detalles y elegir tu talla.';

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const result = products.filter((p) => {
      const matchQ =
        !term ||
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        (p.categoryName || '').toLowerCase().includes(term);
      const matchC = currentCat === 'all' || p.categoryId === currentCat;
      return matchQ && matchC;
    });
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [products, q, currentCat, sort]);

  const { style: sectionStyle, isDark } = getSectionStyle(section.content?.bgColor);

  const pill = (active: boolean) =>
    `px-4 py-2.5 text-[10px] font-bold tracking-[0.2em] uppercase whitespace-nowrap border transition-colors cursor-pointer ${
      active
        ? isDark
          ? 'bg-[#FFFFFF] text-[#0A0A0A] border-[#FFFFFF]'
          : 'bg-[#0A0A0A] text-[#FFFFFF] border-[#0A0A0A]'
        : isDark
        ? 'bg-transparent text-[#FFFFFF] border-[#FFFFFF]/30 hover:border-[#FFFFFF]'
        : 'bg-[#FFFFFF] text-[#0A0A0A] border-[#0A0A0A]/25 hover:border-[#0A0A0A]'
    }`;

  return (
    <section
      id="catalogo-completo"
      style={sectionStyle}
      className="w-full bg-[#FFFFFF] text-[#0A0A0A] py-10 sm:py-16 px-4 sm:px-10 border-t border-[#0A0A0A]/10 transition-colors"
    >
      <div className="max-w-[1400px] mx-auto space-y-6 sm:space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-3">
          <div>
            <h2 className="text-[28px] sm:text-5xl font-black uppercase tracking-tight leading-none">{title}</h2>
            <p className={`text-xs mt-2 ${isDark ? 'text-[#FFFFFF]/65' : 'text-[#0A0A0A]/60'}`}>{subtitle}</p>
          </div>
          <span className={`text-[10px] font-semibold tracking-[0.25em] uppercase ${isDark ? 'text-[#FFFFFF]/75' : 'text-[#0A0A0A]/75'}`}>
            {filtered.length} {filtered.length === 1 ? 'referencia disponible' : 'referencias disponibles'}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-2.5 lg:items-center justify-between">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <button type="button" onClick={() => setCat('all')} className={pill(currentCat === 'all')}>
              {settings?.catalogAllTabLabel || 'Todas'}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCat(cat.id)}
                className={pill(currentCat === cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-[#0A0A0A]/60" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={settings?.catalogSearchPlaceholder || 'Buscar referencia o color...'}
                className="w-full pl-10 pr-8 py-2.5 text-xs bg-[#FFFFFF] border border-[#0A0A0A]/25 focus:border-[#0A0A0A] focus:outline-none placeholder-[#0A0A0A]/45"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  className="absolute right-2.5 top-3 cursor-pointer"
                  aria-label="Limpiar"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="px-3.5 py-2.5 text-xs font-semibold bg-[#FFFFFF] border border-[#0A0A0A]/25 focus:border-[#0A0A0A] focus:outline-none cursor-pointer"
            >
              <option value="default">{settings?.catalogSortDefaultLabel || 'Ordenar: Destacadas'}</option>
              <option value="price-asc">Precio: menor a mayor</option>
              <option value="price-desc">Precio: mayor a menor</option>
              <option value="name">Nombre (A-Z)</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-16 sm:py-20 text-center border border-dashed border-[#0A0A0A]/25">
            <p className="text-xs font-bold tracking-[0.25em] uppercase">{settings?.catalogEmptyTitle || 'Sin resultados'}</p>
            <p className="text-xs text-[#0A0A0A]/60 mt-2">{settings?.catalogEmptySubtitle || 'Prueba con otra búsqueda o categoría.'}</p>
            <button
              type="button"
              onClick={() => {
                setQ('');
                setCat('all');
              }}
              className="mt-5 px-5 py-2.5 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] font-bold tracking-[0.2em] uppercase cursor-pointer"
            >
              {settings?.catalogViewAllLabel || 'Ver todo'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-7 sm:gap-x-5 sm:gap-y-8">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currencySymbol={currencySymbol}
                settings={settings}
                showDescription={showDescription}
                onOpenQuickView={onOpenQuickView}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
