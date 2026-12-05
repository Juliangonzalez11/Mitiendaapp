import React from 'react';
import { AdminDashboard } from '@/components/AdminDashboard';
import { readStoreData } from '@/lib/storeRepo';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { LogoutButton } from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const store = await readStoreData();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F4] text-[#0A0A0A]">
      {/* Admin Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A] text-[#FFFFFF] border-b border-[#FFFFFF]/10 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#262626] hover:bg-[#000000] text-[#FFFFFF] text-xs font-black transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ir a la tienda</span>
          </Link>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#FFFFFF]/15">
            <ShieldCheck className="w-4 h-4 text-[#25D366]" />
            <span className="text-xs font-black text-[#FFFFFF] uppercase tracking-wider">
              {store.settings.storeName} • Panel Privado
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LogoutButton />
        </div>
      </header>

      {/* Main Admin Dashboard */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <AdminDashboard initial={store} />
      </main>
    </div>
  );
}
