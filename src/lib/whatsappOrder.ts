import { CartItem, StoreProduct, StoreSettings, formatCurrency } from '@/types/store';

export function cleanWhatsAppPhone(phone?: string): string {
  const digits = (phone || '').replace(/[^0-9]/g, '');
  // Si es celular de Colombia de 10 dígitos (empieza por 3), agregar indicativo 57 automáticamente
  if (digits.length === 10 && digits.startsWith('3')) {
    return `57${digits}`;
  }
  return digits;
}

export function isValidWhatsAppPhone(phone?: string): boolean {
  const normalized = cleanWhatsAppPhone(phone);
  if (normalized.startsWith('57')) {
    return normalized.length === 12;
  }
  return normalized.length >= 10 && normalized.length <= 15;
}

export function resolveAbsoluteImageUrl(imageUrl?: string, origin?: string): string {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) return imageUrl;
  const base = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  if (!base) return imageUrl;
  return `${base.replace(/\/$/, '')}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

export function getPromoPricing(product: Pick<StoreProduct, 'price' | 'comparePrice' | 'promoEnabled'>, settings?: StoreSettings) {
  const isPromoActive =
    product.promoEnabled !== false &&
    Boolean(product.comparePrice && product.comparePrice > product.price);

  const comparePrice = isPromoActive ? product.comparePrice! : undefined;
  const savings = comparePrice ? comparePrice - product.price : 0;
  const discountPct = comparePrice ? Math.round((savings / comparePrice) * 100) : 0;

  let badgeText = '';
  if (isPromoActive) {
    if (settings?.promoBadgeStyle === 'offer') {
      badgeText = settings.promoBadgeLabel?.trim() || 'OFERTA';
    } else {
      badgeText = discountPct > 0 ? `-${discountPct}%` : settings?.promoBadgeLabel?.trim() || 'OFERTA';
    }
  }

  return {
    isPromoActive,
    comparePrice,
    savings,
    discountPct,
    badgeText,
  };
}

function summarizeDescription(desc?: string, maxLen = 140): string {
  const clean = (desc || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildSingleProductWhatsAppUrl(params: {
  whatsappPhone: string;
  storeName: string;
  currencySymbol: string;
  product: StoreProduct;
  selectedColor?: string;
  selectedVariant?: string;
  quantity: number;
  imageUrl?: string;
}): string {
  const {
    whatsappPhone,
    storeName,
    currencySymbol,
    product,
    selectedColor,
    selectedVariant,
    quantity,
    imageUrl,
  } = params;

  const total = product.price * quantity;
  const shortDesc = summarizeDescription(product.description);
  const absImage = resolveAbsoluteImageUrl(imageUrl || product.thumbnail || product.images?.[0]);

  let msg = `¡Hola, *${storeName}*! 👋\n\n`;
  msg += `Quiero realizar un pedido:\n\n`;
  msg += `🛍️ *Producto:* ${product.name}\n`;
  if (shortDesc) {
    msg += `📝 *Detalle:* ${shortDesc}\n`;
  }
  if (selectedColor) {
    msg += `🎨 *Color:* ${selectedColor}\n`;
  }
  if (selectedVariant) {
    msg += `📏 *Talla:* ${selectedVariant}\n`;
  }
  msg += `🔢 *Cantidad:* ${quantity}\n`;
  if (quantity > 1) {
    msg += `💵 *Precio unitario:* ${formatCurrency(product.price, currencySymbol)}\n`;
  }
  msg += `💰 *Precio:* ${formatCurrency(total, currencySymbol)}\n`;

  if (absImage) {
    msg += `\n📸 *Foto de la prenda:* ${absImage}\n`;
  }

  msg += `\n¡Quedo atento para continuar con mi pedido!`;

  const cleanNumber = cleanWhatsAppPhone(whatsappPhone);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
}

export function buildCartWhatsAppUrl(params: {
  whatsappPhone: string;
  storeName: string;
  currencySymbol: string;
  items: CartItem[];
  totalPrice: number;
}): string {
  const { whatsappPhone, storeName, currencySymbol, items, totalPrice } = params;

  let msg = `¡Hola, *${storeName}*! 👋\n\n`;
  msg += `Quiero realizar este pedido:\n\n`;

  items.forEach((item, index) => {
    msg += `*${index + 1}. ${item.productName}*\n`;
    if (item.selectedColor) msg += `🎨 *Color:* ${item.selectedColor}\n`;
    if (item.selectedVariant) msg += `📏 *Talla:* ${item.selectedVariant}\n`;
    msg += `🔢 *Cantidad:* ${item.quantity}\n`;
    msg += `💰 *Subtotal:* ${formatCurrency(item.price * item.quantity, currencySymbol)}\n`;
    const absImage = resolveAbsoluteImageUrl(item.image);
    if (absImage) msg += `📸 *Foto:* ${absImage}\n`;
    msg += `\n`;
  });

  msg += `━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 *TOTAL DEL PEDIDO:* ${formatCurrency(totalPrice, currencySymbol)}\n\n`;
  msg += `¡Quedo atento para confirmar disponibilidad y envío!`;

  const cleanNumber = cleanWhatsAppPhone(whatsappPhone);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(msg)}`;
}
