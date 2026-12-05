'use client';

import React from 'react';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowRight, MessageCircle } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatCurrency } from '@/types/store';
import { resolveColorHex } from '@/lib/colorMap';

export function CartDrawer({
  whatsappPhone: initialPhone = '573001234567',
  currencySymbol: initialSymbol = '$',
}: {
  whatsappPhone?: string;
  currencySymbol?: string;
}) {
  const { items, isOpen, setIsOpen, removeItem, updateQuantity, totalPrice, totalCount } = useCart();
  const [phone, setPhone] = React.useState(initialPhone);
  const [symbol, setSymbol] = React.useState(initialSymbol);
  const [storeName, setStoreName] = React.useState('Kong sttyles');

  React.useEffect(() => {
    fetch('/api/store')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.settings?.whatsappPhone) setPhone(data.settings.whatsappPhone);
        if (data?.settings?.currencySymbol) setSymbol(data.settings.currencySymbol);
        if (data?.settings?.storeName) setStoreName(data.settings.storeName);
      })
      .catch(() => {});
  }, [isOpen]);

  if (!isOpen) return null;

  const checkoutWhatsApp = () => {
    if (items.length === 0) return;

    let msg = `🛒 *NUEVO PEDIDO — ${storeName.toUpperCase()}*\n\n`;
    items.forEach((item, index) => {
      msg += `*${index + 1}. ${item.productName}*\n`;
      if (item.selectedVariant) {
        msg += `   • Talla/Variante: *${item.selectedVariant}*\n`;
      }
      if (item.selectedColor) {
        msg += `   • Color: *${item.selectedColor}*\n`;
      }
      msg += `   • Cantidad: ${item.quantity}\n`;
      msg += `   • Precio Unit: ${formatCurrency(item.price, symbol)}\n`;
      msg += `   • Subtotal: ${formatCurrency(item.price * item.quantity, symbol)}\n\n`;
    });

    msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
    msg += `💰 *TOTAL DEL PEDIDO: ${formatCurrency(totalPrice, symbol)}*\n\n`;
    msg += `Hola! Me gustaría confirmar disponibilidad y coordinar el envío de mi pedido.`;

    const cleanNumber = phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0A0A0A]/70 backdrop-blur-xs transition-opacity"
        onClick={() => setIsOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <aside className="w-screen max-w-md bg-[#F4F4F4] border-l border-[#E5E5E5] flex flex-col shadow-2xl text-[#0A0A0A]">
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#E5E5E5] bg-[#FFFFFF] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0A0A0A] text-[#FFFFFF] flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-[#FFFFFF]" />
              </div>
              <div>
                <h2 className="text-base font-black tracking-tight uppercase">Tu Carrito</h2>
                <p className="text-xs font-bold text-[#262626]">
                  {totalCount} {totalCount === 1 ? 'prenda seleccionada' : 'prendas seleccionadas'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-2 text-[#0A0A0A] hover:text-[#262626] rounded-xl bg-[#F4F4F4] hover:bg-[#E5E5E5] transition-colors cursor-pointer"
              aria-label="Cerrar carrito"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Items list */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6">
                <div className="w-16 h-16 rounded-2xl bg-[#E5E5E5] text-[#262626] flex items-center justify-center mb-3">
                  <ShoppingBag className="w-8 h-8 stroke-[1.5]" />
                </div>
                <p className="text-sm font-black text-[#0A0A0A] uppercase">Tu carrito está vacío</p>
                <p className="text-xs text-[#404040] mt-1 max-w-[240px]">
                  Explora nuestras camisas y agrega las que te gusten para enviar tu pedido por WhatsApp.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-[#FFFFFF] border border-[#E5E5E5] flex gap-3.5 items-start shadow-xs"
                >
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-xl bg-[#F4F4F4] border border-[#E5E5E5] shrink-0 flex items-center justify-center overflow-hidden">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.productName} className="w-full h-full object-cover" />
                    ) : (
                      <ShoppingBag className="w-6 h-6 text-[#262626]" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-black text-[#0A0A0A] truncate leading-tight">
                      {item.productName}
                    </h3>

                    {/* Variants / Colors */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[11px]">
                      {item.selectedVariant && (
                        <span className="px-2 py-0.5 rounded-md bg-[#0A0A0A] font-bold text-[#FFFFFF]">
                          {item.selectedVariant}
                        </span>
                      )}
                      {item.selectedColor && (
                        <span className="px-2 py-0.5 rounded-md bg-[#F4F4F4] text-[#0A0A0A] border border-[#E5E5E5] font-semibold flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-[#0A0A0A]/30"
                            style={{ backgroundColor: resolveColorHex(item.selectedColor) }}
                          />
                          <span>{item.selectedColor}</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <span className="text-sm font-black text-[#0A0A0A]">
                        {formatCurrency(item.price * item.quantity, symbol)}
                      </span>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-[#E5E5E5] rounded-lg overflow-hidden bg-[#F4F4F4]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="p-1.5 hover:bg-[#FFFFFF] text-[#0A0A0A] cursor-pointer"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-black text-[#0A0A0A]">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="p-1.5 hover:bg-[#FFFFFF] text-[#0A0A0A] cursor-pointer"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="p-1.5 text-[#E11D48] hover:bg-[#FFF1F2] rounded-lg transition-colors cursor-pointer"
                          aria-label="Eliminar producto"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & WhatsApp CTA */}
          {items.length > 0 && (
            <div className="p-4 sm:p-5 border-t border-[#E5E5E5] bg-[#FFFFFF] space-y-3.5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#404040] font-bold">Total del pedido</span>
                <span className="text-2xl font-black text-[#0A0A0A]">
                  {formatCurrency(totalPrice, symbol)}
                </span>
              </div>

              <button
                type="button"
                onClick={checkoutWhatsApp}
                className="w-full flex items-center justify-center gap-2.5 py-4 bg-[#25D366] hover:bg-[#1FB955] active:scale-[0.98] text-[#FFFFFF] text-sm font-black rounded-xl shadow-lg shadow-[#25D366]/25 transition-all cursor-pointer"
              >
                <MessageCircle className="w-5 h-5 fill-[#FFFFFF]" />
                <span>Finalizar pedido por WhatsApp</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-[#404040] text-center leading-relaxed">
                Se abrirá WhatsApp automáticamente con tu pedido organizado listo para enviar.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
