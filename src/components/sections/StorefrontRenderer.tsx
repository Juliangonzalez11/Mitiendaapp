'use client';

import React, { useState } from 'react';
import {
  ProductCategory,
  StoreBanner,
  StoreCollection,
  StoreProduct,
  StoreSection,
  StoreSettings,
} from '@/types/store';
import { HeroBannerSection } from './HeroBannerSection';
import { CategoriesGridSection } from './CategoriesGridSection';
import { EditorialSplitSection } from './EditorialSplitSection';
import { BenefitsBarSection } from './BenefitsBarSection';
import { FeaturedProductsSection } from './FeaturedProductsSection';
import { NewArrivalsSection } from './NewArrivalsSection';
import { CollectionBannerSection } from './CollectionBannerSection';
import { AllProductsSection } from './AllProductsSection';
import { ImageCarouselSection } from './ImageCarouselSection';
import { MarqueeStripSection } from './MarqueeStripSection';
import { DirectCatalogCtaSection } from './DirectCatalogCtaSection';
import { ProductQuickView } from '@/components/ProductQuickView';

interface StorefrontRendererProps {
  sections: StoreSection[];
  products: StoreProduct[];
  categories: ProductCategory[];
  settings: StoreSettings;
  banners?: StoreBanner[];
  collections?: StoreCollection[];
}

export function StorefrontRenderer({
  sections,
  products,
  categories,
  settings,
  banners = [],
}: StorefrontRendererProps) {
  const [quickViewProduct, setQuickViewProduct] = useState<StoreProduct | null>(null);
  const [activeCategoryId, setActiveCategoryId] = useState<string>('all');

  return (
    <>
      <div className="flex flex-col w-full">
        {sections.map((section) => {
          if (!section.active) return null;

          switch (section.type) {
            case 'hero_banner':
              return (
                <HeroBannerSection
                  key={section.id}
                  section={section}
                  settings={settings}
                  banners={banners}
                />
              );

            case 'categories_grid':
              return (
                <CategoriesGridSection
                  key={section.id}
                  section={section}
                  categories={categories}
                  settings={settings}
                  onSelectCategory={setActiveCategoryId}
                />
              );

            case 'editorial_split':
              return (
                <EditorialSplitSection
                  key={section.id}
                  section={section}
                  settings={settings}
                />
              );

            case 'benefits_bar':
              return <BenefitsBarSection key={section.id} section={section} />;

            case 'featured_products':
              return (
                <FeaturedProductsSection
                  key={section.id}
                  section={section}
                  products={products}
                  currencySymbol={settings.currencySymbol}
                  settings={settings}
                  onOpenQuickView={setQuickViewProduct}
                />
              );

            case 'new_arrivals':
              return (
                <NewArrivalsSection
                  key={section.id}
                  section={section}
                  products={products}
                  currencySymbol={settings.currencySymbol}
                  settings={settings}
                  onOpenQuickView={setQuickViewProduct}
                />
              );

            case 'collection_banner':
              return (
                <CollectionBannerSection
                  key={section.id}
                  section={section}
                  settings={settings}
                />
              );

            case 'all_products':
              return (
                <AllProductsSection
                  key={section.id}
                  section={section}
                  products={products}
                  categories={categories}
                  currencySymbol={settings.currencySymbol}
                  settings={settings}
                  onOpenQuickView={setQuickViewProduct}
                  activeCategoryId={activeCategoryId}
                  onSelectCategory={setActiveCategoryId}
                />
              );

            case 'image_carousel':
              return <ImageCarouselSection key={section.id} section={section} />;

            case 'marquee_strip':
              return <MarqueeStripSection key={section.id} section={section} settings={settings} />;

            case 'direct_catalog_cta':
              return <DirectCatalogCtaSection key={section.id} section={section} />;

            default:
              return null;
          }
        })}
      </div>

      {/* Enlarged Product Inspection & Fullscreen Zoom Modal */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          currencySymbol={settings.currencySymbol}
          whatsappPhone={settings.whatsappPhone}
          storeName={settings.storeName}
          settings={settings}
        />
      )}
    </>
  );
}
