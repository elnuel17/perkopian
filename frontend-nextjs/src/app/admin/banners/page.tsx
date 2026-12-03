'use client';

import { useEffect, useState } from 'react';
import { api, getImageUrl } from '@/lib/api';
import { Banner } from '@/types';
import {
  Film,
  Image as ImageIcon,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  Tag,
  Pencil,
  X,
} from 'lucide-react';

interface HeroTag {
  id: number;
  label: string;
  is_highlight: boolean;
  sort_order: number;
}

function isVideoFile(path: string | null): boolean {
  if (!path) return false;
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(path);
}

export default function AdminBannersPage() {
  // === STATE VIDEO / BANNER ===
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [file, setFile] = useState<File | null>(null);

  // === STATE HERO TAGS (PILL KATEGORI) ===
  const [tags, setTags] = useState<HeroTag[]>([]);
  const [tagLoading, setTagLoading] = useState(true);
  const [tagSubmitting, setTagSubmitting] = useState(false);
  const [tagError, setTagError] = useState('');

  const [tagLabel, setTagLabel] = useState('');
  const [tagSortOrder, setTagSortOrder] = useState('1');
  const [tagHighlight, setTagHighlight] = useState(false);
  const [editingTagId, setEditingTagId] = useState<number | null>(null);

  // === FETCH BANNERS ===
  const fetchBanners = async () => {
    try {
      const res = await api.get('/admin/banners');
      setBanners(res.data.data || []);
    } catch {
      setError('Gagal memuat data banner/video.');
    } finally {
      setLoading(false);
    }
  };

  // === FETCH HERO TAGS ===
  const fetchTags = async () => {
    try {
      const res = await api.get('/hero-tags');
      const data: HeroTag[] = res.data.data || [];
      setTags(data);
      if (!editingTagId) {
        setTagSortOrder(String(data.length + 1));
      }
    } catch {
      setTagError('Gagal memuat data tag hero.');
    } finally {
      setTagLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
    fetchTags();
  }, []);

  // === HANDLER BANNER ===
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Pilih file video (.mp4/.webm) atau gambar terlebih dahulu.');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('subtitle', subtitle);
      formData.append('sort_order', sortOrder);
      formData.append('is_active', '1');
      formData.append('image', file);

      await api.post('/admin/banners', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setTitle('');
      setSubtitle('');
      setSortOrder('1');
      setFile(null);
      const inputEl = document.getElementById('banner-file-input') as HTMLInputElement;
      if (inputEl) inputEl.value = '';

      await fetchBanners();
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Gagal mengunggah video/banner.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (banner: Banner) => {
    try {
      await api.put(`/admin/banners/${banner.id}`, {
        is_active: !banner.is_active,
      });
      await fetchBanners();
    } catch {
      alert('Gagal mengubah status.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus video/banner ini?')) return;
    try {
      await api.delete(`/admin/banners/${id}`);
      await fetchBanners();
    } catch {
      alert('Gagal menghapus data.');
    }
  };

  // === HANDLER HERO TAGS ===
  const handleTagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTagSubmitting(true);
    setTagError('');

    try {
      const payload = {
        label: tagLabel,
        is_highlight: tagHighlight,
        sort_order: Number(tagSortOrder) || 1,
      };

      if (editingTagId) {
        await api.put(`/admin/hero-tags/${editingTagId}`, payload);
      } else {
        await api.post('/admin/hero-tags', payload);
      }

      resetTagForm();
      await fetchTags();
    } catch (err: any) {
      setTagError(err?.response?.data?.message || 'Gagal menyimpan tag.');
    } finally {
      setTagSubmitting(false);
    }
  };

  const handleEditTag = (tag: HeroTag) => {
    setEditingTagId(tag.id);
    setTagLabel(tag.label);
    setTagSortOrder(String(tag.sort_order));
    setTagHighlight(tag.is_highlight);
    setTagError('');
  };

  const resetTagForm = () => {
    setEditingTagId(null);
    setTagLabel('');
    setTagHighlight(false);
    setTagSortOrder(String(tags.length + 1));
    setTagError('');
  };

  const handleDeleteTag = async (id: number) => {
    if (!confirm('Hapus tag kategori ini?')) return;
    try {
      await api.delete(`/admin/hero-tags/${id}`);
      if (editingTagId === id) resetTagForm();
      await fetchTags();
    } catch {
      alert('Gagal menghapus tag.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2C1E16]">Kelola Video Hero, Banner & Tag</h1>
        <p className="text-sm text-stone-500 mt-1">
          Unggah video singkat (.mp4 / .webm, maks 25MB) untuk latar Hero, gambar promo, serta atur pill tag di bagian bawah Hero.
        </p>
      </div>

      {/* =========================================================
          BAGIAN 1: FORM UPLOAD VIDEO / BANNER
      ========================================================= */}
      <form
        onSubmit={handleSubmit}
        className="card-3d bg-white rounded-[1.75rem] border border-stone-200/80 p-6 sm:p-8 space-y-5"
      >
        <h2 className="font-bold text-base text-[#2C1E16] flex items-center gap-2">
          <Plus className="w-4 h-4 text-orange-500" /> Tambah Video Hero / Banner Baru
        </h2>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Judul / Label *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Video Seduh Espresso Hero"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Urutan Tampil</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">Keterangan Singkat (Opsional)</label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Deskripsi tambahan jika menggunakan banner gambar"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">
            File Video (.mp4 / .webm) atau Gambar (.jpg / .png / .webp) *
          </label>
          <input
            id="banner-file-input"
            type="file"
            required
            accept="video/mp4,video/webm,video/quicktime,image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-stone-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-900 hover:file:bg-amber-200 cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-3d px-6 py-3 bg-gradient-to-r from-[#2C1E16] to-[#4A3224] text-amber-300 font-semibold text-sm rounded-2xl disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Mengunggah...' : 'Simpan & Tampilkan di Web'}
        </button>
      </form>

      {/* =========================================================
          BAGIAN 2: KELOLA PILL / TAG KATEGORI HERO
      ========================================================= */}
      <div className="card-3d bg-white rounded-[1.75rem] border border-stone-200/80 p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base text-[#2C1E16] flex items-center gap-2">
              <Tag className="w-4 h-4 text-orange-500" />
              {editingTagId ? 'Edit Pill / Tag Hero' : 'Kelola Pill / Tag Kategori Hero'}
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Mengatur label bulat yang tampil di garis batas bawah Hero (Espresso, Manual Brew, Santai, dll).
            </p>
          </div>
          {editingTagId && (
            <button
              type="button"
              onClick={resetTagForm}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 text-stone-600 hover:bg-stone-200 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Batal Edit
            </button>
          )}
        </div>

        {tagError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
            {tagError}
          </div>
        )}

        <form onSubmit={handleTagSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5 space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Teks Tag *</label>
            <input
              type="text"
              required
              value={tagLabel}
              onChange={(e) => setTagLabel(e.target.value)}
              placeholder="Contoh: Espresso, Manual Brew, Santai"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Urutan</label>
            <input
              type="number"
              value={tagSortOrder}
              onChange={(e) => setTagSortOrder(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="sm:col-span-3 flex items-center gap-2.5 py-2.5">
            <input
              id="tag-highlight"
              type="checkbox"
              checked={tagHighlight}
              onChange={(e) => setTagHighlight(e.target.checked)}
              className="w-4 h-4 rounded accent-[#2C1E16] cursor-pointer"
            />
            <label htmlFor="tag-highlight" className="text-xs font-semibold text-stone-700 cursor-pointer">
              Warna Gelap (Highlight)
            </label>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={tagSubmitting}
              className="w-full btn-3d px-4 py-2.5 bg-gradient-to-r from-[#2C1E16] to-[#4A3224] text-amber-300 font-semibold text-sm rounded-xl disabled:opacity-50 cursor-pointer"
            >
              {tagSubmitting ? '...' : editingTagId ? 'Update' : 'Simpan'}
            </button>
          </div>
        </form>

        {/* Preview & Daftar Tag */}
        <div className="pt-4 border-t border-stone-100">
          <p className="text-xs font-semibold text-stone-500 mb-3">
            Preview Tampilan di Beranda:
          </p>

          {tagLoading ? (
            <p className="text-xs text-stone-400">Memuat tag...</p>
          ) : tags.length === 0 ? (
            <p className="text-xs text-stone-400">Belum ada tag ditambahkan.</p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-full border-2 border-[#2C1E16] text-xs font-bold shadow-[3px_3px_0px_#2C1E16] transition-all ${
                    tag.is_highlight
                      ? 'bg-[#2C1E16] text-white'
                      : 'bg-white text-[#2C1E16]'
                  }`}
                >
                  <span className="opacity-60">#{tag.sort_order}</span>
                  <span>{tag.label}</span>

                  <div className="flex items-center gap-1 ml-1 pl-2 border-l border-current/20">
                    <button
                      type="button"
                      onClick={() => handleEditTag(tag)}
                      title="Edit Tag"
                      className="p-1 rounded-full hover:bg-orange-500/20 text-orange-500 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTag(tag.id)}
                      title="Hapus Tag"
                      className="p-1 rounded-full hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================
          BAGIAN 3: DAFTAR VIDEO & BANNER TERPASANG
      ========================================================= */}
      <div className="space-y-4">
        <h2 className="font-bold text-base text-[#2C1E16]">Daftar Video & Banner Terpasang</h2>

        {loading ? (
          <div className="p-8 text-center text-sm text-stone-500 bg-white rounded-3xl border border-stone-200">
            Memuat data...
          </div>
        ) : banners.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500 bg-white rounded-3xl border border-stone-200">
            Belum ada video atau banner. Hero beranda saat ini menampilkan gelas kopi 3D default.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {banners.map((item) => {
              const mediaUrl = getImageUrl(item.image) || '';
              const isVideo = isVideoFile(item.image);

              return (
                <div
                  key={item.id}
                  className="card-3d bg-white rounded-[1.75rem] border border-stone-200/80 overflow-hidden flex flex-col"
                >
                  <div className="relative h-48 bg-stone-900">
                    {isVideo ? (
                      <video
                        src={mediaUrl}
                        muted
                        loop
                        autoPlay
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <img src={mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                    )}
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[11px] font-semibold">
                      {isVideo ? (
                        <>
                          <Film className="w-3.5 h-3.5 text-orange-400" /> Video Latar Hero
                        </>
                      ) : (
                        <>
                          <ImageIcon className="w-3.5 h-3.5 text-amber-300" /> Banner Gambar
                        </>
                      )}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-[#2C1E16]">{item.title}</h3>
                      {item.subtitle && (
                        <p className="text-xs text-stone-500 mt-1">{item.subtitle}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                      <button
                        onClick={() => toggleActive(item)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                          item.is_active
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {item.is_active ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Aktif
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> Nonaktif
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}