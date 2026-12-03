'use client';

import { useEffect, useState } from 'react';
import { api, getImageUrl } from '@/lib/api';
import { Menu } from '@/types';
import { Plus, Trash2, Coffee } from 'lucide-react';

interface Category {
  id: number;
  name: string;
}

export default function AdminMenuPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchMenus = () => {
    setLoading(true);
    api
      .get('/admin/menus') // Gunakan endpoint admin agar menu tidak aktif tetap terlihat
      .then((res) => setMenus(res.data.data || []))
      .catch(() => setMenus([]))
      .finally(() => setLoading(false));
  };

  const fetchCategories = () => {
    api
      .get('/categories')
      .then((res) => {
        const list = res.data.data || res.data || [];
        setCategories(list);
        if (list.length > 0) {
          setCategoryId(String(list[0].id));
        }
      })
      .catch(() => setCategories([]));
  };

  useEffect(() => {
    fetchMenus();
    fetchCategories();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('price', price);
      formData.append('category_id', categoryId); // Sesuai dengan validasi Laravel
      formData.append('description', description);
      formData.append('is_featured', isFeatured ? '1' : '0');
      if (image) {
        formData.append('image', image);
      }

      // Jangan set Content-Type manual agar boundary FormData otomatis terpasang
      await api.post('/admin/menus', formData);

      setName('');
      setPrice('');
      setDescription('');
      setIsFeatured(false);
      setImage(null);
      fetchMenus();
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        'Gagal menambah menu. Pastikan semua data benar.';
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus menu ini?')) return;
    try {
      await api.delete(`/admin/menus/${id}`);
      fetchMenus();
    } catch {
      alert('Gagal menghapus menu.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2C1E16]">Kelola Menu Kopi</h1>
        <p className="text-sm text-stone-500 mt-1">
          Tambah atau hapus daftar kopi dan minuman yang tampil di halaman pengunjung.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-sm space-y-4"
      >
        <h2 className="font-bold text-base text-[#2C1E16]">Tambah Menu Baru</h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Nama Menu (mis. Es Kopi Susu)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-amber-500"
          />
          <input
            type="number"
            placeholder="Harga (mis. 18000)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-amber-500"
          />
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-amber-500 bg-white"
          >
            {categories.length === 0 ? (
              <option value="">Memuat kategori...</option>
            ) : (
              categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))
            )}
          </select>
        </div>

        <textarea
          placeholder="Deskripsi singkat menu..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:border-amber-500"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="text-xs text-stone-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-50 file:text-amber-800 hover:file:bg-amber-100"
            />
            <label className="inline-flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded text-amber-600"
              />
              Tampilkan di Menu Favorit Beranda
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting || !categoryId}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2C1E16] hover:bg-[#3E2A1F] text-amber-300 font-semibold text-xs rounded-xl transition-colors disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {submitting ? 'Menyimpan...' : 'Simpan Menu'}
          </button>
        </div>
      </form>

      <div className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500">Memuat daftar menu...</div>
        ) : menus.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">Belum ada menu terdaftar.</div>
        ) : (
          <div className="divide-y divide-stone-100">
            {menus.map((menu) => (
              <div
                key={menu.id}
                className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-stone-50/70"
              >
                <div className="flex items-center gap-4">
                  {menu.image ? (
                    <img
                      src={getImageUrl(menu.image) || ''}
                      alt={menu.name}
                      className="w-14 h-14 rounded-2xl object-cover bg-stone-100"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Coffee className="w-6 h-6" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-[#2C1E16]">{menu.name}</h3>
                      {menu.is_featured && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Favorit
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">
                      Rp {Number(menu.price).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(menu.id)}
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors"
                  title="Hapus Menu"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}