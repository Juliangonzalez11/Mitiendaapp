'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';

export function LogoutButton() {
  const router = useRouter();
  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };
  return (
    <button
      type="button"
      onClick={logout}
      title="Cerrar sesión"
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black text-[#FFFFFF] bg-[#E11D48] hover:bg-[#BE123C] transition-colors cursor-pointer"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Salir</span>
    </button>
  );
}
