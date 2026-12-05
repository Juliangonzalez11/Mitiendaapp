'use client';

import React, { useState } from 'react';
import { ArrowRight, Plus, Shirt } from 'lucide-react';
import { StoreProduct, StoreSettings, formatCurrency } from '@/types/store';
import { useCart } from '@/context/CartContext';
import { isDarkHex } from '@/lib/sectionTheme';
import { getPromoPricing } from '@/lib/whatsappOrder';

export const ProductCard: React.FC<{
  product: StoreProduct;
  currencySymbol?: string;
  settings?: StoreSettings;
  showDescription?: boolean;
  onOpenQuickView?: (product: StoreProduct) => void;
}> = ({ product, currencySymbol = '$', settings, showDescription = false, onOpenQuickView }) => {
  const [hovered, setHovered] = useState(false);
  const [addedLabel, setAddedLabel] = useState('');
  const { addItem } = useCart();

  const gallery = Array.from(new Set([product.thumbnail, ...(product.images || [])].filter(Boolean)));
  const primaryImage = gallery[0] || '';
  const secondaryImage = gallery[1] || '';

  const { isPromoActive, comparePrice, badgeText } = getPromoPricing(product, settings);

  const quickAdd = (e: React.MouseEvent, size?: string) => {
    e.stopPropagation();
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.price,
      comparePrice: product.comparePrice,
      image: primaryImage,
      selectedColor: product.colors?.[0],
      selectedVariant: size ?? product.variants?.[0],
      quantity: 1,
    });
    setAddedLabel(size ? `Talla ${size} agregada` : 'Agregada');
    setTimeout(() => setAddedLabel(''), 1500);
  };

  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const borderSetting = settings?.cardBorderColor;
  const showBorder = borderSetting !== 'none';
  const resolvedBorderColor =
    borderSetting && borderSetting !== 'none' ? borderSetting : 'rgba(10, 10, 10, 0.25)';

  const cardBg = settings?.cardBgColor?.trim();
  const hasCardBg = Boolean(cardBg && cardBg !== 'transparent');
  const cardDark = hasCardBg ? isDarkHex(cardBg) : false;

  const articleStyle: React.CSSProperties = {};
  if (showBorder) articleStyle.borderColor = resolvedBorderColor;
  if (hasCardBg) {
    articleStyle.backgroundColor = cardBg;
    articleStyle.color = cardDark ? '#FFFFFF' : '#0A0A0A';
  }

  return (
    <article
      onClick={() => onOpenQuickView?.(product)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={Object.keys(articleStyle).length > 0 ? articleStyle : undefined}
      className={`group cursor-pointer text-inherit transition-colors ${
        showBorder ? 'border p-1.5 sm:p-2' : hasCardBg ? 'p-1.5 sm:p-2' : ''
      }`}
    >
      {/* Image stage: vertical 4/5 en celular para lucir las prendas completas, cuadrado en web */}
      <div className="relative aspect-[4/5] sm:aspect-square w-full bg-[#F4F4F4] overflow-hidden">
        {primaryImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={hovered && secondaryImage ? secondaryImage : primaryImage}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#0A0A0A]/35">
            <Shirt className="w-12 h-12 stroke-[1.1]" />
            <span className="text-[9px] tracking-[0.25em] uppercase font-semibold">Foto pendiente</span>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-col gap-1 items-start">
          {isPromoActive && badgeText && (
            <span className="px-2 py-0.5 sm:py-1 bg-[#B91C1C] text-[#FFFFFF] text-[9px] font-bold tracking-widest uppercase">
              {badgeText}
            </span>
          )}
          {product.isNew && (
            <span className="px-2 py-0.5 sm:py-1 bg-[#FFFFFF] text-[#0A0A0A] text-[9px] font-bold tracking-widest uppercase shadow-xs">
              {settings?.productNewBadge || 'Nuevo'}
            </span>
          )}
        </div>

        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute top-2 right-2 sm:top-2.5 sm:right-2.5 px-2 py-0.5 sm:py-1 bg-[#FFFFFF] text-[#B91C1C] text-[9px] font-bold tracking-wider uppercase shadow-xs">
            Quedan {product.stock}
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-[#FFFFFF]/70 flex items-center justify-center">
            <span className="px-3 py-1.5 bg-[#0A0A0A] text-[#FFFFFF] text-[10px] font-bold tracking-[0.25em] uppercase">
              {settings?.productSoldOutBadge || 'Agotado'}
            </span>
          </div>
        )}

        {/* Botón táctil limpio en celular */}
        {product.stock !== 0 && (
          <span
            aria-hidden="true"
            className="sm:hidden absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#FFFFFF]/95 text-[#0A0A0A] shadow-md flex items-center justify-center"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          </span>
        )}

        {/* Desktop quick-add bar */}
        {product.stock !== 0 && (
          <div className="hidden sm:flex absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-[#FFFFFF]/95 backdrop-blur-xs px-3 py-2.5 items-center justify-center gap-1.5">
            {addedLabel ? (
              <span className="text-[10px] font-bold tracking-[0.2em] uppercase">{addedLabel} ✓</span>
            ) : hasVariants ? (
              <>
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#0A0A0A]/60 mr-1">
                  Agregar
                </span>
                {product.variants!.slice(0, 6).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={(e) => quickAdd(e, v)}
                    className="min-w-7 h-7 px-1.5 border border-[#0A0A0A]/25 hover:bg-[#0A0A0A] hover:text-[#FFFFFF] hover:border-[#0A0A0A] text-[10px] font-bold transition-colors cursor-pointer"
                  >
                    {v}
                  </button>
                ))}
              </>
            ) : (
              <button
                type="button"
                onClick={(e) => quickAdd(e)}
                className="text-[10px] font-bold tracking-[0.22em] uppercase cursor-pointer hover:underline"
              >
                {settings?.productQuickAddLabel || '+ Agregar al carrito'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Caption */}
      <div className={`flex items-start justify-between gap-2 pt-2.5 sm:pt-3 ${showBorder || hasCardBg ? 'px-1 pb-1' : ''}`}>
        <div className="min-w-0">
          <h3 className="text-xs font-bold sm:font-semibold leading-snug line-clamp-2">{product.name}</h3>
          {showDescription && product.description && (
            <p className="mt-1 text-[11px] opacity-65 leading-snug line-clamp-2">
              {product.description}
            </p>
          )}
          <p className="mt-1 text-xs flex items-baseline gap-2 flex-wrap">
            <span className="font-black text-[13px] sm:text-sm">{formatCurrency(product.price, currencySymbol)}</span>
            {isPromoActive && comparePrice && (
              <span className="text-[11px] line-through opacity-55">
                {formatCurrency(comparePrice, currencySymbol)}
              </span>
            )}
          </p>
          {hasVariants && (
            <p className="sm:hidden mt-1 text-[10px] font-medium tracking-wider opacity-65 uppercase truncate">
              {product.variants!.join(' · ')}
            </p>
          )}
        </div>
        <span className="hidden sm:inline-flex shrink-0 mt-0.5 text-inherit group-hover:translate-x-1 transition-transform">
          <ArrowRight className="w-4 h-4" />
        </span>
      </div>
    </article>
  );
};
