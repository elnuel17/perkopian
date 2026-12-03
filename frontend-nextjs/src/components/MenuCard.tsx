'use client';

import { Menu } from '@/types';
import { formatRupiah, getImageUrl } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { Plus, Check, Coffee } from 'lucide-react';
import { useState } from 'react';

export default function MenuCard({ menu }: { menu: Menu }) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const imgSrc = getImageUrl(menu.image);

  const handleAdd = () => {
    addItem(menu, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 900);
  };

  return (
    <div className="card-3d group flex flex-col justify-between bg-white rounded-[1.75rem] border border-stone-200/70 overflow-hidden">
      <div>
        <div className="relative h-48 bg-gradient-to-b from-amber-50/90 to-stone-100/60 flex items-center justify-center overflow-hidden">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={menu.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="flex flex-col items-center justify-center">
              {/* Piringan 3D Lembut di Belakang Ikon */}
              <div className="w-16 h-16 rounded-2xl bg-white shadow-[0_10px_20px_rgba(44,30,22,0.08),inset_0_2px_4px_rgba(255,255,255,1)] flex items-center justify-center text-amber-800 group-hover:-translate-y-1 transition-transform duration-300">
                <Coffee className="w-8 h-8 stroke-[1.75]" />
              </div>
              <span className="text-[11px] font-medium text-stone-400 mt-2.5">
                {menu.category?.name || 'Coffee'}
              </span>
            </div>
          )}

          {menu.is_featured && (
            <span className="absolute top-3.5 left-3.5 px-3 py-1 text-[11px] font-semibold bg-white/95 backdrop-blur-md text-amber-800 rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.08)]">
              Favorit
            </span>
          )}
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-amber-700 mb-1">
            {menu.category?.name}
          </div>
          <h3 className="font-bold text-base text-[#2C1E16] leading-snug mb-1.5">
            {menu.name}
          </h3>
          <p className="text-sm text-stone-500 line-clamp-2 leading-relaxed">
            {menu.description || 'Racikan kopi segar pilihan yang diseduh hangat maupun dingin.'}
          </p>
        </div>
      </div>

      <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-2">
        <span className="font-bold text-base text-[#2C1E16]">
          {formatRupiah(menu.price)}
        </span>

        <button
          onClick={handleAdd}
          disabled={!menu.is_available}
          className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-xs ${
            added
              ? 'bg-emerald-600 text-white'
              : 'bg-amber-100/90 hover:bg-amber-500 text-amber-950 hover:text-white'
          }`}
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" /> Ditambah
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" /> Tambah
            </>
          )}
        </button>
      </div>
    </div>
  );
}