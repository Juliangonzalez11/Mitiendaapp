// Tipos para la tienda virtual multiproducto y editor de secciones (CMS)

export type SectionType =
  | 'hero_banner'
  | 'categories_grid'
  | 'editorial_split'
  | 'benefits_bar'
  | 'featured_products'
  | 'new_arrivals'
  | 'collection_banner'
  | 'all_products'
  | 'image_carousel'
  | 'marquee_strip'
  | 'direct_catalog_cta';

export interface SectionSlide {
  id: string;
  imageUrl: string;
  mobileImageUrl?: string;
  title?: string;
  subtitle?: string;
  btnText?: string;
  btnLink?: string;
}

export interface SectionContent {
  bgColor?: string;
  bgImage?: string;
  mobileBgImage?: string;
  badgeText?: string;
  btnText?: string;
  btnLink?: string;
  align?: 'left' | 'center' | 'right';
  height?: 'sm' | 'md' | 'lg' | 'full';
  secondaryBtnText?: string;
  secondaryBtnLink?: string;
  editorialText?: string;
  editorialImage?: string;
  editorialImages?: string[];
  quoteText?: string;
  signatureText?: string;
  slides?: SectionSlide[];
  autoplaySeconds?: number;
  marqueeText?: string;
  benefits?: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
  selectedCategoryIds?: string[];
  selectedProductIds?: string[];
  limit?: number;
}

export interface StoreSection {
  id: string;
  type: SectionType;
  name: string;
  title: string;
  subtitle?: string;
  active: boolean;
  order: number;
  content: SectionContent;
}

export interface ProductCategory {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  order?: number;
}

export interface StoreProduct {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  price: number; // Precio actual
  comparePrice?: number; // Precio anterior / tachado opcional
  promoEnabled?: boolean; // Activar/desactivar visualización promocional por producto
  images: string[];
  thumbnail: string;
  colors?: string[]; // Colores opcionales
  variants?: string[]; // Tallas o variantes opcionales
  stock: number; // Unidades disponibles
  featured: boolean; // Si aparece en destacados
  isNew?: boolean; // Si aparece en nuevos lanzamientos
  active: boolean; // Visible en tienda
  createdAt?: string;
}

export interface StoreBanner {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  btnText?: string;
  btnLink?: string;
  active: boolean;
  order?: number;
}

export interface StoreCollection {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  productIds: string[];
  active: boolean;
}

export interface StoreSettings {
  storeName: string;
  watermarkText?: string;
  tagline: string;
  announcement: string;
  whatsappPhone: string;
  whatsappMessage?: string;
  currencySymbol: string;
  currencyLabel?: string;
  logoUrl?: string;
  instagramUrl?: string;
  instagramHandle?: string;
  facebookUrl?: string;
  facebookHandle?: string;
  tiktokUrl?: string;
  tiktokHandle?: string;
  location?: string;
  contactEmail?: string;
  // Textos editables de Navegación
  navHomeLabel?: string;
  navStoreLabel?: string;
  navCategoriesLabel?: string;
  navFeaturedLabel?: string;
  navContactLabel?: string;
  // Textos editables de Catálogo y Prendas
  catalogAllTabLabel?: string;
  catalogSearchPlaceholder?: string;
  catalogViewAllLabel?: string;
  catalogSortDefaultLabel?: string;
  catalogEmptyTitle?: string;
  catalogEmptySubtitle?: string;
  categoryCtaLabel?: string;
  productNewBadge?: string;
  productSoldOutBadge?: string;
  productQuickAddLabel?: string;
  productAddToCartLabel?: string;
  productWhatsappOrderLabel?: string;
  whatsappFloatLabel?: string;
  cardBgColor?: string;
  cardBorderColor?: string;
  // Configuración global de promociones
  promoDefaultIncrement?: number;
  promoBadgeStyle?: 'percent' | 'offer';
  promoBadgeLabel?: string;
  // Textos editables del Footer y Tienda Virtual
  footerHeadline?: string;
  footerDescription?: string;
  virtualStoreBadge?: string;
  footerTrust1?: string;
  footerTrust2?: string;
  footerNavTitle?: string;
  footerSocialTitle?: string;
  footerSocialSubtitle?: string;
  footerWhatsappText?: string;
  footerShippingText?: string;
  footerCopyright?: string;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  comparePrice?: number;
  image: string;
  selectedColor?: string;
  selectedVariant?: string;
  quantity: number;
}

export interface StoreData {
  settings: StoreSettings;
  sections: StoreSection[];
  categories: ProductCategory[];
  products: StoreProduct[];
  banners: StoreBanner[];
  collections: StoreCollection[];
}

export const formatCurrency = (amount: number, symbol = '$'): string => {
  return `${symbol} ${new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};
