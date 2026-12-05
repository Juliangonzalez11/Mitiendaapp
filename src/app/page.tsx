import React from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { getPublicStoreData } from '@/lib/storeRepo';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';
import { TopBar } from '@/components/sections/TopBar';
import { NavBar } from '@/components/NavBar';
import { StorefrontRenderer } from '@/components/sections/StorefrontRenderer';
import { DarkFooter } from '@/components/sections/DarkFooter';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const store = await getPublicStoreData();
  const name = store.settings.storeName || 'Kong sttyles';
  return {
    title: `${name} | Tienda Oficial`,
    description:
      store.settings.tagline ||
      `${name} — Catálogo moderno con zoom de prendas y pedidos directos por WhatsApp.`,
  };
}

export default async function HomePage() {
  const store = await getPublicStoreData();
  const cookieStore = await cookies();
  const isAdmin = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0A0A0A]">
      {/* 1. Top Announcement Bar */}
      <TopBar settings={store.settings} />

      {/* 2. Main Navigation Bar */}
      <NavBar
        storeName={store.settings.storeName}
        logoUrl={store.settings.logoUrl}
        categories={store.categories}
        isAdmin={isAdmin}
        settings={store.settings}
      />

      {/* 3. Dynamic Section-driven Storefront */}
      <main className="flex-1 w-full">
        <StorefrontRenderer
          sections={store.sections}
          products={store.products}
          categories={store.categories}
          settings={store.settings}
          banners={store.banners}
          collections={store.collections}
        />
      </main>

      {/* 4. Dark Footer */}
      <DarkFooter settings={store.settings} />

      {/* 5. Floating Direct WhatsApp Button */}
      <WhatsAppFloat settings={store.settings} />
    </div>
  );
}
