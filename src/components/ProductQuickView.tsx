'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Check,
  MessageCircle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Shirt,
} from 'lucide-react';
import { StoreProduct, StoreSettings, formatCurrency } from '@/types/store';
import { useCart } from '@/context/CartContext';
import { resolveColorHex } from '@/lib/colorMap';

interface ProductQuickViewProps {
  product: StoreProduct | null;
  onClose: () => void;
  currencySymbol?: string;
  whatsappPhone?: string;
  storeName?: string;
  settings?: StoreSettings;
}

export function ProductQuickView({
  product,
  onClose,
  currencySymbol = '$',
  whatsappPhone = '573001234567',
  storeName = 'Kong sttyles',
  settings,
}: ProductQuickViewProps) {
  const { addItem } = useCart();

  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product?.colors?.[0]
  );
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(
    product?.variants?.[0]
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Gallery slider state
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Manual zoom state (only activated manually by button click, never on hover)
  const [manualZoom, setManualZoom] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Fullscreen Lightbox Zoom state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1.75);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const gallery = product
    ? Array.from(new Set([product.thumbnail, ...(product.images || [])].filter(Boolean)))
    : [];
  const currentImage = gallery[activeImageIdx] || '';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) {
          setLightboxOpen(false);
          setZoomScale(1.75);
          setPan({ x: 0, y: 0 });
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowRight' && gallery.length > 1) {
        setActiveImageIdx((i) => (i + 1) % gallery.length);
        setPan({ x: 0, y: 0 });
      } else if (e.key === 'ArrowLeft' && gallery.length > 1) {
        setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length);
        setPan({ x: 0, y: 0 });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, gallery.length, onClose]);

  if (!product) return null;

  const hasDiscount = Boolean(product.comparePrice && product.comparePrice > product.price);
  const discountPct = hasDiscount
    ? Math.round(((product.comparePrice! - product.price) / product.comparePrice!) * 100)
    : 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const openLightbox = () => {
    if (!currentImage) return;
    setZoomScale(1.75);
    setPan({ x: 0, y: 0 });
    setLightboxOpen(true);
  };

  const handleLightboxPointerDown = (e: React.PointerEvent) => {
    if (zoomScale <= 1) return;
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleLightboxPointerMove = (e: React.PointerEvent) => {
    if (!dragging || zoomScale <= 1) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleLightboxPointerUp = () => {
    setDragging(false);
  };

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.price,
      comparePrice: product.comparePrice,
      image: currentImage,
      selectedColor,
      selectedVariant,
      quantity,
    });
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 900);
  };

  const handleDirectWhatsApp = () => {
    let msg = `Hola! Me interesa esta prenda de *${storeName}*:\n\n`;
    msg += `*${product.name}*\n`;
    msg += `Precio unitario: ${formatCurrency(product.price, currencySymbol)}\n`;
    if (selectedVariant) msg += `Talla / Variante: *${selectedVariant}*\n`;
    if (selectedColor) msg += `Color: *${selectedColor}*\n`;
    msg += `Cantidad: *${quantity}*\n`;
    msg += `Total: *${formatCurrency(product.price * quantity, currencySymbol)}*\n`;
    msg += `\n¿Tienen disponibilidad para envío?`;

    const cleanNumber = whatsappPhone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-[#0A0A0A]/85 backdrop-blur-sm"
        onClick={onClose}
      >
        <div
          role="dialog"
          aria-modal="true"
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-5xl max-h-[94dvh] sm:max-h-[92vh] bg-[#FFFFFF] rounded-t-2xl sm:rounded-none border border-[#0A0A0A]/15 shadow-2xl text-[#0A0A0A] flex flex-col md:grid md:grid-cols-12 overflow-hidden"
        >
          {/* Mobile Sticky Sheet Header */}
          <div className="md:hidden shrink-0 bg-[#FFFFFF]/95 backdrop-blur-md border-b border-[#0A0A0A]/10 px-4 pt-2.5 pb-3 flex flex-col gap-2 z-20">
            <div className="w-10 h-1 rounded-full bg-[#0A0A0A]/20 mx-auto" />
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2">
                <span className="px-2 py-0.5 bg-[#0A0A0A] text-[#FFFFFF] text-[9px] font-bold uppercase tracking-[0.2em] shrink-0">
                  {product.categoryName || 'Prenda'}
                </span>
                <p className="text-xs font-extrabold uppercase tracking-tight text-[#0A0A0A] truncate">{product.name}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 border border-[#0A0A0A]/15 bg-[#F4F4F4] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] text-[#0A0A0A] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body on Mobile / Grid on Desktop */}
          <div className="flex-1 overflow-y-auto md:overflow-visible md:contents">
            {/* Left: Editorial Garment Viewer with Luminous Backdrop + Manual Zoom */}
            <div className="md:col-span-7 bg-[#F2F2F0] p-0 sm:p-4 flex flex-col justify-between gap-2.5 relative">
              {/* Main Interactive Image Area */}
              <div
                onMouseMove={manualZoom ? handleMouseMove : undefined}
                onClick={() => {
                  if (manualZoom) {
                    setManualZoom(false);
                  } else {
                    openLightbox();
                  }
                }}
                className={`relative aspect-[4/5] sm:aspect-square w-full bg-[#EAEAE6] overflow-hidden flex items-center justify-center ${
                  manualZoom ? 'cursor-zoom-out' : 'cursor-pointer'
                }`}
              >
                {currentImage ? (
                  <>
                    {/* Luminous subtle blurred backdrop so portrait/square photos never have stark white side bars */}
                    {!manualZoom && (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={currentImage}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover scale-110 select-none pointer-events-none"
                          style={{ filter: 'blur(28px) brightness(1.18) saturate(1.08)' }}
                        />
                        <div className="absolute inset-0 bg-[#FFFFFF]/25 pointer-events-none" />
                      </>
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentImage}
                      alt={product.name}
                      style={
                        manualZoom
                          ? {
                              transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                              transform: 'scale(2.2)',
                            }
                          : undefined
                      }
                      className="relative z-[1] w-full h-full object-contain transition-transform duration-200 ease-out select-none"
                    />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#262626] gap-3 p-8 text-center">
                    <div className="w-20 h-20 bg-[#E5E5E5] flex items-center justify-center">
                      <Shirt className="w-10 h-10 stroke-[1.4]" />
                    </div>
                    <p className="text-xs font-black uppercase tracking-wider text-[#171717]">
                      Agrega fotos desde el panel Admin para activar el zoom
                    </p>
                  </div>
                )}

                {/* Top Left Editorial Discount Badge */}
                <div className="flex absolute top-3 left-3 z-10 flex-col gap-1.5 pointer-events-none">
                  {hasDiscount && (
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] bg-[#0A0A0A] text-[#FFFFFF]">
                      {discountPct > 0 ? `-${discountPct}%` : 'OFERTA'}
                    </span>
                  )}
                </div>

                {/* Top Right Manual Zoom Controls */}
                {currentImage && (
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setManualZoom((z) => !z);
                      }}
                      className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                        manualZoom
                          ? 'bg-[#25D366] text-[#FFFFFF]'
                          : 'bg-[#FFFFFF]/95 hover:bg-[#FFFFFF] text-[#0A0A0A] border border-[#0A0A0A]/20'
                      }`}
                    >
                      {manualZoom ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                      <span>{manualZoom ? 'Quitar Zoom' : 'Lupa'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLightbox();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A0A0A]/90 hover:bg-[#0A0A0A] text-[#FFFFFF] text-[10px] font-bold tracking-[0.18em] uppercase transition-colors cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Ampliar</span>
                    </button>
                  </div>
                )}

                {/* Slider Arrows */}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setManualZoom(false);
                        setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length);
                      }}
                      aria-label="Foto anterior"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-[#FFFFFF]/90 hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-[#FFFFFF] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setManualZoom(false);
                        setActiveImageIdx((i) => (i + 1) % gallery.length);
                      }}
                      aria-label="Foto siguiente"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-[#FFFFFF]/90 hover:bg-[#0A0A0A] text-[#0A0A0A] hover:text-[#FFFFFF] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    {/* Mobile Pagination Dots */}
                    <div className="sm:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 bg-[#0A0A0A]/65 backdrop-blur-xs">
                      {gallery.map((_, idx) => (
                        <span
                          key={idx}
                          className={`block transition-all ${
                            idx === activeImageIdx ? 'w-5 h-[3px] bg-[#FFFFFF]' : 'w-2 h-[3px] bg-[#FFFFFF]/45'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnail Strip */}
              {gallery.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto px-3.5 pb-2 sm:px-0 sm:pb-0 no-scrollbar">
                  {gallery.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => {
                        setManualZoom(false);
                        setActiveImageIdx(idx);
                      }}
                      className={`w-14 h-14 sm:w-16 sm:h-16 shrink-0 overflow-hidden border bg-[#FFFFFF] transition-all cursor-pointer ${
                        idx === activeImageIdx
                          ? 'border-[#0A0A0A] ring-1 ring-[#0A0A0A]'
                          : 'border-[#0A0A0A]/15 opacity-65 hover:opacity-100'
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Garment Info, Options & Conversion CTAs */}
            <div className="md:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-6 md:border-l md:border-[#0A0A0A]/10 md:overflow-y-auto md:max-h-[92vh]">
              <div className="space-y-5">
                <div className="hidden md:flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.26em] uppercase text-[#0A0A0A]/55">
                      {storeName} • {product.categoryName || 'Prenda'}
                    </p>
                    <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#0A0A0A] leading-[1.08] mt-2">
                      {product.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] border border-[#0A0A0A]/15 transition-colors cursor-pointer shrink-0"
                    aria-label="Cerrar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Mobile Title */}
                <div className="md:hidden space-y-1">
                  <h2 className="text-lg font-black uppercase tracking-tight text-[#0A0A0A] leading-snug">
                    {product.name}
                  </h2>
                </div>

                {/* Price */}
                <div className="flex items-center justify-between gap-2 flex-wrap pb-4 border-b border-[#0A0A0A]/10">
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#0A0A0A]">
                      {formatCurrency(product.price, currencySymbol)}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-[#0A0A0A]/45 line-through font-semibold">
                        {formatCurrency(product.comparePrice!, currencySymbol)}
                      </span>
                    )}
                  </div>
                  {product.stock > 0 && (
                    <span className="md:hidden text-[10px] font-bold tracking-[0.18em] uppercase text-[#059669]">
                      {product.stock} disponibles
                    </span>
                  )}
                </div>

              {/* Description */}
              {product.description && (
                <p className="text-xs sm:text-[13px] text-[#0A0A0A]/70 leading-relaxed">
                  {product.description}
                </p>
              )}

              {/* Colors */}
              {product.colors && product.colors.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <label className="text-[10px] font-bold text-[#0A0A0A]/65 uppercase tracking-[0.22em] block">
                    Color:{' '}
                    <span className="text-[#0A0A0A] font-black">{selectedColor}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`px-3.5 py-2 text-[11px] font-bold tracking-[0.12em] uppercase border transition-colors flex items-center gap-2 cursor-pointer ${
                          selectedColor === c
                            ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                            : 'border-[#0A0A0A]/25 bg-[#FFFFFF] text-[#0A0A0A] hover:border-[#0A0A0A]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-[#0A0A0A]/30 shrink-0"
                          style={{ backgroundColor: resolveColorHex(c) }}
                        />
                        <span>{c}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes / Variants */}
              {product.variants && product.variants.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <label className="text-[10px] font-bold text-[#0A0A0A]/65 uppercase tracking-[0.22em] block">
                    Talla:{' '}
                    <span className="text-[#0A0A0A] font-black">{selectedVariant}</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`min-w-[44px] px-3.5 py-2 text-xs font-black tracking-wider border transition-colors cursor-pointer ${
                          selectedVariant === v
                            ? 'border-[#0A0A0A] bg-[#0A0A0A] text-[#FFFFFF]'
                            : 'border-[#0A0A0A]/25 bg-[#FFFFFF] text-[#0A0A0A] hover:border-[#0A0A0A]'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center justify-between pt-4 border-t border-[#0A0A0A]/10">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-[#0A0A0A]/65 uppercase tracking-[0.22em]">
                    Cantidad
                  </span>
                  <div className="flex items-center border border-[#0A0A0A]/25 bg-[#FFFFFF]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-2 text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                      aria-label="Disminuir"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-xs font-black text-[#0A0A0A] tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-3 py-2 text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                      aria-label="Aumentar"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {product.stock > 0 && (
                  <span className="hidden md:inline text-[10px] font-bold tracking-[0.18em] uppercase text-[#059669]">
                    {product.stock} disponibles
                  </span>
                )}
              </div>
            </div>

            {/* Desktop Action CTAs */}
            <div className="hidden md:block space-y-2.5 pt-4 border-t border-[#0A0A0A]/10">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`w-full flex items-center justify-center gap-2.5 py-3.5 text-[11px] font-bold tracking-[0.22em] uppercase transition-colors active:scale-[0.99] cursor-pointer ${
                  added
                    ? 'bg-[#25D366] text-[#FFFFFF]'
                    : 'bg-[#0A0A0A] hover:bg-[#262626] text-[#FFFFFF]'
                }`}
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" /> ¡Agregada al carrito!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" /> {settings?.productAddToCartLabel || 'Agregar al carrito'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDirectWhatsApp}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 text-[11px] font-bold tracking-[0.22em] uppercase border border-[#0A0A0A] bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#25D366] hover:border-[#25D366] hover:text-[#FFFFFF] transition-colors cursor-pointer active:scale-[0.99]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{settings?.productWhatsappOrderLabel || 'Pedir esta prenda por WhatsApp'}</span>
              </button>
            </div>
            </div>
          </div>

          {/* Mobile Sticky Bottom Action Bar */}
          <div className="md:hidden shrink-0 bg-[#FFFFFF]/95 backdrop-blur-md border-t border-[#0A0A0A]/10 px-4 py-3 flex items-center gap-2 z-20">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-[11px] font-bold tracking-[0.16em] uppercase transition-colors active:scale-[0.99] cursor-pointer ${
                added
                  ? 'bg-[#25D366] text-[#FFFFFF]'
                  : 'bg-[#0A0A0A] text-[#FFFFFF]'
              }`}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" /> ¡Agregada!
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>Agregar • {formatCurrency(product.price * quantity, currencySymbol)}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDirectWhatsApp}
              aria-label="Pedir por WhatsApp"
              className="shrink-0 flex items-center justify-center gap-1.5 px-4 py-3 border border-[#0A0A0A] bg-[#FFFFFF] text-[#0A0A0A] hover:bg-[#25D366] hover:text-[#FFFFFF] text-[11px] font-bold tracking-[0.14em] uppercase active:scale-[0.99] cursor-pointer transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && currentImage && (
        <div
          className="fixed inset-0 z-[70] bg-[#0A0A0A]/95 flex flex-col items-center justify-between p-4 select-none"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Top Zoom Toolbar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl flex items-center justify-between gap-3 z-20"
          >
            <div className="text-[#FFFFFF] min-w-0">
              <p className="text-xs sm:text-sm font-black uppercase truncate">{product.name}</p>
              <p className="text-[11px] text-[#E5E5E5] font-bold">
                Arrastra la imagen para mover • Zoom {Math.round(zoomScale * 100)}%
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setZoomScale((s) => Math.max(1, Number((s - 0.5).toFixed(2))));
                  if (zoomScale <= 1.5) setPan({ x: 0, y: 0 });
                }}
                className="p-2.5 rounded-xl bg-[#FFFFFF]/10 hover:bg-[#262626] text-[#FFFFFF] cursor-pointer transition-colors"
                title="Alejar"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(3.5, Number((s + 0.5).toFixed(2))))}
                className="p-2.5 rounded-xl bg-[#FFFFFF]/10 hover:bg-[#262626] text-[#FFFFFF] cursor-pointer transition-colors"
                title="Acercar"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomScale(1);
                  setPan({ x: 0, y: 0 });
                }}
                className="p-2.5 rounded-xl bg-[#FFFFFF]/10 hover:bg-[#262626] text-[#FFFFFF] cursor-pointer transition-colors"
                title="Restablecer zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2.5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-[#FFFFFF] cursor-pointer transition-colors ml-1"
                title="Cerrar vista ampliada"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Center Zoomable Stage */}
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={handleLightboxPointerDown}
            onPointerMove={handleLightboxPointerMove}
            onPointerUp={handleLightboxPointerUp}
            onPointerLeave={handleLightboxPointerUp}
            className={`relative flex-1 w-full flex items-center justify-center overflow-hidden my-3 ${
              zoomScale > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={currentImage}
              alt={product.name}
              draggable={false}
              onDoubleClick={() => {
                if (zoomScale > 1) {
                  setZoomScale(1);
                  setPan({ x: 0, y: 0 });
                } else {
                  setZoomScale(2.25);
                }
              }}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
              }}
              className="max-h-[75vh] max-w-[90vw] object-contain transition-transform duration-150 rounded-xl"
            />

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFFFFF]/15 hover:bg-[#262626] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveImageIdx((i) => (i + 1) % gallery.length);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#FFFFFF]/15 hover:bg-[#262626] text-[#FFFFFF] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Thumbnails */}
          {gallery.length > 1 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-2 overflow-x-auto max-w-full pb-1"
            >
              {gallery.map((img, idx) => (
                <button
                  key={img + idx}
                  type="button"
                  onClick={() => {
                    setActiveImageIdx(idx);
                    setPan({ x: 0, y: 0 });
                  }}
                  className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer ${
                    idx === activeImageIdx ? 'border-[#262626]' : 'border-[#FFFFFF]/20 opacity-60'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
