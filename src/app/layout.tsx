import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/context/CartContext';
import { CartDrawer } from '@/components/CartDrawer';

export const metadata: Metadata = {
  title: 'Kong sttyles | Tienda Oficial de Camisas & Estilo Urbano',
  description:
    'Kong sttyles — Camisas modernas de alto gramaje, catálogo visual interactivo con zoom y pedidos directos por WhatsApp.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FFFFFF] text-[#0A0A0A] selection:bg-[#262626] selection:text-[#FFFFFF]">
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
