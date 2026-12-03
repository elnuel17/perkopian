'use client';

import { useEffect, useState } from 'react';
import { api, getImageUrl } from '@/lib/api';
import { Journey } from '@/types';
import { Edit3, Plus, Trash2, X } from 'lucide-react';

export default function AdminJourneysPage() {
  const [journeys, setJourneys] = useState<Journey[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [year, setYear] = useState('');
  const [badge, setBadge] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const fetchJourneys = async () => {
    try {
      const res = await api.get('/journeys');
      setJourneys(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJourneys();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setYear('');
    setBadge('');
    setTitle('');
    setDescription('');
    setSortOrder(String(journeys.length + 1));
    setImageFile(null);
    const input = document.getElementById('journey-img-input') as HTMLInputElement;
    if (input) input.value = '';
  };

  const startEdit = (item: Journey) => {
    setEditingId(item.id);
    setYear(item.year);
    setBadge(item.badge);
    setTitle(item.title);
    setDescription(item.description);
    setSortOrder(String(item.sort_order));
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('year', year);
      formData.append('badge', badge);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('sort_order', sortOrder);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editingId) {
        await api.post(`/admin/journeys/${editingId}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        await api.post('/admin/journeys', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      }

      resetForm();
      await fetchJourneys();
    } catch {
      alert('Gagal menyimpan data perjalanan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus titik perjalanan ini?')) return;
    try {
      await api.delete(`/admin/journeys/${id}`);
      await fetchJourneys();
    } catch {
      alert('Gagal menghapus data.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2C1E16]">Kelola Perjalanan (Tentang Kami)</h1>
        <p className="text-sm text-stone-500 mt-1">
          Atur cerita tahun ke tahun di jalan raya berliku beserta ilustrasi gelas kopi PNG transparan.
        </p>
      </div>

      {/* Form Tambah / Edit */}
      <form
        onSubmit={handleSubmit}
        className="card-3d bg-white rounded-[1.75rem] border border-stone-200/80 p-6 sm:p-8 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-base text-[#2C1E16] flex items-center gap-2">
            <Plus className="w-4 h-4 text-orange-500" />
            {editingId ? 'Edit Titik Perjalanan' : 'Tambah Titik Perjalanan Baru'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Tahun *</label>
            <input
              type="text"
              required
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Contoh: 2023"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Label Tahap *</label>
            <input
              type="text"
              required
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Contoh: Ide Awal"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Urutan</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">Judul Cerita *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Dari Obrolan Santai & Biji Pilihan"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">Keterangan / Kutipan *</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tuliskan cerita singkat pada tahap ini..."
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">
            Ilustrasi Gelas Kopi PNG Transparan (Opsional — menggantikan kartu kotak standar)
          </label>
          <input
            id="journey-img-input"
            type="file"
            accept="image/png,image/webp,image/jpeg"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full text-sm text-stone-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-900 hover:file:bg-amber-200 cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="btn-3d px-6 py-3 bg-gradient-to-r from-[#2C1E16] to-[#4A3224] text-amber-300 font-semibold text-sm rounded-2xl disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Tambah ke Perjalanan'}
        </button>
      </form>

      {/* Daftar Milestone */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-2 p-8 text-center text-sm text-stone-500 bg-white rounded-3xl border border-stone-200">
            Memuat data perjalanan...
          </div>
        ) : journeys.length === 0 ? (
          <div className="col-span-2 p-8 text-center text-sm text-stone-500 bg-white rounded-3xl border border-stone-200">
            Belum ada data perjalanan di database (halaman depan menampilkan contoh bawaan).
          </div>
        ) : (
          journeys.map((item) => (
            <div
              key={item.id}
              className="card-3d bg-white rounded-[1.75rem] border border-stone-200/80 p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex gap-4 items-start">
                {item.image && (
                  <img
                    src={getImageUrl(item.image) || ''}
                    alt={item.title}
                    className="w-20 h-20 object-contain rounded-2xl bg-amber-50/70 p-2 shrink-0"
                  />
                )}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#2C1E16] text-amber-300 text-xs font-bold">
                      {item.year}
                    </span>
                    <span className="text-xs font-semibold text-amber-700">{item.badge}</span>
                  </div>
                  <h3 className="font-bold text-[#2C1E16]">{item.title}</h3>
                  <p className="text-xs text-stone-500 leading-relaxed">{item.description}</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => startEdit(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}