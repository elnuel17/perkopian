'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Category, Menu } from '@/types';
import MenuCard from '@/components/MenuCard';
import { Search } from 'lucide-react';

export default function MenuPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/menus'), api.get('/categories')])
      .then(([menuRes, catRes]) => {
        setMenus(menuRes.data.data || []);
        setCategories(catRes.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredMenus = menus.filter((m) => {
    const matchCategory =
      activeCategory === 'all' || m.category?.slug === activeCategory;
    const matchSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      (m.description || '').toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Katalog Minuman & Camilan
          </span>
          <h1 className="text-3xl font-bold text-[#2C1E16] mt-1">
            Daftar Menu Perkopian
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kopi favoritmu..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white rounded-xl border border-stone-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200/60 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory('all')}
          className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-[#2C1E16] text-white shadow-sm'
              : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
          }`}
        >
          Semua Menu
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.slug)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeCategory === cat.slug
                ? 'bg-[#2C1E16] text-white shadow-sm'
                : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-12 rounded-2xl bg-white border border-stone-200/80 text-center text-sm text-stone-500">
          Memuat daftar menu...
        </div>
      ) : filteredMenus.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-stone-200/80 text-center text-sm text-stone-500">
          Menu tidak ditemukan.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredMenus.map((menu) => (
            <MenuCard key={menu.id} menu={menu} />
          ))}
        </div>
      )}
    </div>
  );
}