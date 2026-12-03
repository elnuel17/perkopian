'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Coffee, ShoppingBag } from 'lucide-react';
import { api, getImageUrl } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';

export default function Navbar() {
  const pathname = usePathname();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [siteName, setSiteName] = useState('Perkopian');
  const [imgError, setImgError] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const totalItems = useCartStore((state) =>
    (state.items ?? []).reduce(
      (sum: number, item: { qty?: number; quantity?: number }) =>
        sum + (item.qty ?? item.quantity ?? 1),
      0
    )
  );

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;

    let active = true;

    api
      .get('/settings')
      .then((res) => {
        if (!active) return;
        const data = res.data?.data ?? res.data;

        if (data?.site_name) {
          setSiteName(data.site_name);
        }

        if (data?.logo) {
          setLogoUrl(getImageUrl(data.logo));
          setImgError(false);
        } else {
          setLogoUrl(null);
        }
      })
      .catch(() => {
        if (!active) return;
        setLogoUrl(null);
      });

    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname?.startsWith('/admin')) return;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  // Jangan tampilkan Navbar pengunjung jika sedang berada di halaman /admin
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // Di halaman beranda ('/'), navbar menumpuk di atas video agar video terlihat full dari atas
  const isOverlayHome = pathname === '/';
  const useTransparentStyle = isOverlayHome && !isScrolled;

  return (
    <header
      className={`top-0 inset-x-0 z-30 transition-all duration-300 ${
        isOverlayHome ? 'fixed' : 'sticky'
      } ${
        useTransparentStyle
          ? 'bg-transparent border-b border-transparent text-white'
          : 'bg-white border-b border-stone-200/80 shadow-sm text-[#2C1E16]'
      }`}
    >
      <div
        className={`max-w-6xl mx-auto px-3 sm:px-8 flex items-center justify-between gap-2 transition-all duration-300 ${
          isScrolled ? 'py-2' : 'py-3 sm:py-3.5'
        }`}
      >
        <Link href="/" className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 group">
          {logoUrl && !imgError ? (
            <img
              src={logoUrl}
              alt={siteName}
              onError={() => setImgError(true)}
              className={`rounded-xl object-contain bg-white border border-stone-200/80 p-0.5 shadow-sm shrink-0 transition-all duration-300 ${
                isScrolled ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-9 h-9 sm:w-12 sm:h-12'
              }`}
            />
          ) : (
            <div
              className={`rounded-xl bg-[#2C1E16] text-amber-400 flex items-center justify-center shadow-sm shrink-0 transition-all duration-300 ${
                isScrolled ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-9 h-9 sm:w-12 sm:h-12'
              }`}
            >
              <Coffee
                className={`transition-all duration-300 ${
                  isScrolled ? 'w-4 h-4' : 'w-5 h-5 sm:w-6 sm:h-6'
                }`}
              />
            </div>
          )}
          <span
            className={`font-bold tracking-tight whitespace-nowrap transition-all duration-300 ${
              isScrolled ? 'text-sm sm:text-lg' : 'text-sm sm:text-xl'
            } ${useTransparentStyle ? 'text-white drop-shadow-sm' : 'text-[#2C1E16]'}`}
          >
            {siteName}
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-4 shrink-0">
          <Link
            href="/"
            className={`px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              pathname === '/'
                ? useTransparentStyle
                  ? 'bg-white/20 text-white backdrop-blur-sm'
                  : 'bg-amber-100/80 text-amber-900'
                : useTransparentStyle
                  ? 'text-white/90 hover:bg-white/15'
                  : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            Beranda
          </Link>
          <Link
            href="/menu"
            className={`px-2 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              pathname === '/menu'
                ? useTransparentStyle
                  ? 'bg-white/20 text-white backdrop-blur-sm'
                  : 'bg-amber-100/80 text-amber-900'
                : useTransparentStyle
                  ? 'text-white/90 hover:bg-white/15'
                  : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            Menu
          </Link>
          <Link
            href="/checkout"
            className="relative animate-bounce hover:animate-none inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#2C1E16] text-amber-300 hover:bg-[#3E2A1F] active:scale-[0.98] text-xs sm:text-sm font-semibold shadow-sm whitespace-nowrap shrink-0 transition-colors"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span>Keranjang</span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center min-w-4 sm:min-w-5 h-4 sm:h-5 px-1 rounded-full bg-amber-400 text-[#2C1E16] text-[10px] sm:text-xs font-extrabold leading-none">
                {totalItems}
              </span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}