'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Coffee,
  LogOut,
  ExternalLink,
  ShoppingBag,
  Image as ImageIcon,
  Map,
  MapPin,
  Settings,
  Users,
  Menu as MenuIcon,
  X,
} from 'lucide-react';

const baseAdminMenus = [
  { label: 'Menu', href: '/admin/menu', icon: Coffee },
  { label: 'Pesanan', href: '/admin/orders', icon: ShoppingBag },
  { label: 'Banner', href: '/admin/banners', icon: ImageIcon },
  { label: 'Perjalanan', href: '/admin/journeys', icon: Map },
  { label: 'Lokasi', href: '/admin/location', icon: MapPin },
  { label: 'Pengaturan', href: '/admin/settings', icon: Settings },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [hasToken, setHasToken] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const publicAdminRoutes = [
    '/admin/login',
    '/admin/register',
    '/admin/forgot-password',
  ];

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const userRaw = localStorage.getItem('admin_user');

    if (!token) {
      setHasToken(false);
      setIsSuperAdmin(false);
      if (pathname && !publicAdminRoutes.includes(pathname)) {
        router.replace('/admin/login');
      }
    } else {
      setHasToken(true);
      if (userRaw) {
        try {
          const user = JSON.parse(userRaw);
          setIsSuperAdmin(user.role === 'super_admin');
        } catch {
          setIsSuperAdmin(false);
        }
      }
    }
  }, [pathname, router]);

  if (pathname && publicAdminRoutes.includes(pathname)) {
    return null;
  }

  if (!hasToken) {
    return null;
  }

  const menus = isSuperAdmin
    ? [
        ...baseAdminMenus,
        { label: 'Kelola Admin', href: '/admin/users', icon: Users },
      ]
    : baseAdminMenus;

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    setHasToken(false);
    setIsSuperAdmin(false);
    setIsOpen(false);
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <>
      {/* TOP BAR MOBILE (Hanya muncul di layar < lg / 1024px) */}
      <header className="lg:hidden sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="px-4 h-16 flex items-center justify-between">
          <Link href="/admin/menu" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#2C1E16] text-amber-400 flex items-center justify-center shadow-xs">
              <Coffee className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-[#2C1E16]">
                Perkopian
              </span>
              <span className="text-[11px] font-semibold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                {isSuperAdmin ? 'Super Admin' : 'Admin'}
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="p-2 rounded-xl text-stone-600 hover:text-[#2C1E16] hover:bg-stone-100 transition-colors cursor-pointer"
            aria-label="Buka Menu"
          >
            <MenuIcon className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* OVERLAY GELAP MOBILE */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* SIDEBAR (Slide-over di Mobile, Fixed di Desktop) */}
      <aside
        className={`fixed top-0 left-0 z-50 h-screen w-64 bg-white border-r border-stone-200/80 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Bagian Atas: Brand & Daftar Menu */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="h-16 px-5 border-b border-stone-200/80 flex items-center justify-between shrink-0">
            <Link
              href="/admin/menu"
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-2.5"
            >
              <div className="w-9 h-9 rounded-xl bg-[#2C1E16] text-amber-400 flex items-center justify-center shadow-xs shrink-0">
                <Coffee className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-base leading-none tracking-tight text-[#2C1E16]">
                  Perkopian
                </span>
                <span className="mt-1 w-fit text-[10px] font-semibold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                  {isSuperAdmin ? 'Super Admin' : 'Admin'}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 cursor-pointer"
              aria-label="Tutup Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-3.5 space-y-1.5">
            {menus.map((item) => {
              const Icon = item.icon;
              const isActive = pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#2C1E16] text-amber-300 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bagian Bawah: Lihat Web & Keluar */}
        <div className="p-4 border-t border-stone-200/80 space-y-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-stone-600 hover:text-[#2C1E16] border border-stone-200 hover:bg-stone-50 transition-colors"
          >
            <span>Lihat Web</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 w-full px-3 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}