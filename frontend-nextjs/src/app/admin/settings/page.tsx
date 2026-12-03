'use client';

import { useEffect, useState } from 'react';
import { api, getImageUrl } from '@/lib/api';
import { Coffee, Upload, Trash2, Star, Pencil, Check, X, QrCode } from 'lucide-react';

interface ReviewItem {
  id: number;
  name: string;
  rating: number;
  comment: string;
}

export default function AdminSettingsPage() {
  const [siteName, setSiteName] = useState('Perkopian');
  const [heroTitle, setHeroTitle] = useState('Kopi segar untuk setiap momen santai.');
  const [heroSubtitle, setHeroSubtitle] = useState('Fokus pada tujuanmu, biar kami yang siapkan kopinya.');

  // State Kontak WA & IG
  const [contactTitle, setContactTitle] = useState('Ada pertanyaan atau mau pesan banyak?');
  const [contactWhatsapp, setContactWhatsapp] = useState('6281234567890');
  const [contactInstagram, setContactInstagram] = useState('@perkopian.id');

  // State Daftar Ulasan & Edit Ulasan
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState('');
  const [updatingReview, setUpdatingReview] = useState(false);

  // State Logo
  const [currentLogo, setCurrentLogo] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // State Barcode QRIS
  const [currentQris, setCurrentQris] = useState<string | null>(null);
  const [qrisFile, setQrisFile] = useState<File | null>(null);
  const [qrisPreview, setQrisPreview] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const fetchReviews = () => {
    api
      .get('/reviews')
      .then((res) => setReviews(res.data?.data ?? res.data ?? []))
      .catch(() => setReviews([]));
  };

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        const data = res.data?.data ?? res.data;
        if (data?.site_name) setSiteName(data.site_name);
        if (data?.hero_title) setHeroTitle(data.hero_title);
        if (data?.hero_subtitle) setHeroSubtitle(data.hero_subtitle);
        if (data?.contact_title) setContactTitle(data.contact_title);
        if (data?.contact_whatsapp) setContactWhatsapp(data.contact_whatsapp);
        if (data?.contact_instagram) setContactInstagram(data.contact_instagram);
        if (data?.logo) setCurrentLogo(getImageUrl(data.logo));
        if (data?.qris) setCurrentQris(getImageUrl(data.qris));
      })
      .catch(() => {});

    fetchReviews();
  }, []);

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);

  useEffect(() => {
    if (!qrisPreview) return;
    return () => URL.revokeObjectURL(qrisPreview);
  }, [qrisPreview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setFile(selected);
    if (selected) {
      setPreview(URL.createObjectURL(selected));
    } else {
      setPreview(null);
    }
  };

  const handleQrisFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    setQrisFile(selected);
    if (selected) {
      setQrisPreview(URL.createObjectURL(selected));
    } else {
      setQrisPreview(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setIsError(false);

    try {
      const formData = new FormData();
      formData.append('site_name', siteName);
      formData.append('hero_title', heroTitle);
      formData.append('hero_subtitle', heroSubtitle);
      formData.append('contact_title', contactTitle);
      formData.append('contact_whatsapp', contactWhatsapp);
      formData.append('contact_instagram', contactInstagram);
      if (file) {
        formData.append('logo', file);
      }
      if (qrisFile) {
        formData.append('qris', qrisFile);
      }

      const res = await api.post('/admin/settings/logo', formData);

      const updatedData = res.data?.data ?? res.data;
      if (updatedData?.site_name) setSiteName(updatedData.site_name);
      if (updatedData?.hero_title) setHeroTitle(updatedData.hero_title);
      if (updatedData?.hero_subtitle) setHeroSubtitle(updatedData.hero_subtitle);
      if (updatedData?.contact_title) setContactTitle(updatedData.contact_title);
      if (updatedData?.contact_whatsapp) setContactWhatsapp(updatedData.contact_whatsapp);
      if (updatedData?.contact_instagram) setContactInstagram(updatedData.contact_instagram);
      if (updatedData?.logo) setCurrentLogo(getImageUrl(updatedData.logo));
      if (updatedData?.qris) setCurrentQris(getImageUrl(updatedData.qris));

      setPreview(null);
      setFile(null);
      const inputEl = document.getElementById('logo-file-input') as HTMLInputElement;
      if (inputEl) inputEl.value = '';

      setQrisPreview(null);
      setQrisFile(null);
      const qrisInputEl = document.getElementById('qris-file-input') as HTMLInputElement;
      if (qrisInputEl) qrisInputEl.value = '';

      setMessage('Pengaturan brand, barcode QRIS, teks beranda, dan kontak berhasil diperbarui.');
    } catch (err: any) {
      setIsError(true);
      setMessage(
        err?.response?.data?.message ||
          'Gagal menyimpan pengaturan. Pastikan sudah login dan endpoint aktif.'
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditReview = (rev: ReviewItem) => {
    setEditingReviewId(rev.id);
    setEditName(rev.name);
    setEditRating(rev.rating);
    setEditComment(rev.comment);
  };

  const cancelEditReview = () => {
    setEditingReviewId(null);
    setEditName('');
    setEditRating(5);
    setEditComment('');
  };

  const handleUpdateReview = async (id: number) => {
    if (!editName.trim() || !editComment.trim()) return;
    setUpdatingReview(true);
    try {
      await api.put(`/admin/reviews/${id}`, {
        name: editName.trim(),
        rating: editRating,
        comment: editComment.trim(),
      });
      setEditingReviewId(null);
      fetchReviews();
    } catch {
      alert('Gagal memperbarui ulasan.');
    } finally {
      setUpdatingReview(false);
    }
  };

  const handleDeleteReview = async (id: number) => {
    if (!confirm('Hapus ulasan ini?')) return;
    try {
      await api.delete(`/admin/reviews/${id}`);
      fetchReviews();
    } catch {
      alert('Gagal menghapus ulasan.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2C1E16]">Pengaturan Brand, QRIS & Kontak</h1>
        <p className="text-sm text-stone-500 mt-1">
          Ganti logo navbar, barcode pembayaran QRIS, nama brand, teks hero harian, serta nomor WhatsApp & Instagram.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-[1.75rem] border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-xs"
      >
        {message && (
          <div
            className={`p-3.5 rounded-xl text-xs font-semibold border ${
              isError
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            {message}
          </div>
        )}

        {/* Bagian Logo */}
        <div className="flex items-center gap-4">
          {preview || currentLogo ? (
            <img
              src={preview || currentLogo || ''}
              alt="Preview Logo"
              className="w-16 h-16 rounded-2xl object-contain bg-stone-50 border border-stone-200 p-2 shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#2C1E16] text-amber-400 flex items-center justify-center shrink-0">
              <Coffee className="w-7 h-7" />
            </div>
          )}
          <div className="text-xs text-stone-500">
            <p className="font-semibold text-stone-700">Pratinjau Logo Saat Ini</p>
            <p>Disarankan PNG transparan, WEBP, atau SVG/JPG persegi agar rapi di navbar.</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">Nama Brand</label>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">Upload File Logo Baru</label>
          <input
            id="logo-file-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml"
            onChange={handleFileChange}
            className="w-full text-sm text-stone-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-900 hover:file:bg-amber-200 cursor-pointer"
          />
        </div>

        <hr className="border-stone-100" />

        {/* Bagian Barcode QRIS Pembayaran */}
        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#2C1E16]">Barcode Pembayaran QRIS</h2>
            <p className="text-xs text-stone-500">
              Unggah 1 gambar barcode QRIS resmi kedai Anda. Gambar ini akan tampil otomatis saat pelanggan checkout.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {qrisPreview || currentQris ? (
              <img
                src={qrisPreview || currentQris || ''}
                alt="Preview QRIS"
                className="w-28 h-28 rounded-2xl object-contain bg-stone-50 border border-stone-200 p-2 shrink-0"
              />
            ) : (
              <div className="w-28 h-28 rounded-2xl bg-stone-100 text-stone-400 border border-dashed border-stone-300 flex flex-col items-center justify-center gap-1 shrink-0">
                <QrCode className="w-7 h-7" />
                <span className="text-[10px] font-medium">Belum ada QRIS</span>
              </div>
            )}
            <div className="text-xs text-stone-500 space-y-1">
              <p className="font-semibold text-stone-700">Pratinjau Barcode QRIS Saat Ini</p>
              <p>Pastikan gambar QRIS jelas, tidak terpotong, dan mudah dipindai kamera HP (JPG/PNG/WEBP, maks 5MB).</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Upload Gambar Barcode QRIS</label>
            <input
              id="qris-file-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleQrisFileChange}
              className="w-full text-sm text-stone-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-900 hover:file:bg-amber-200 cursor-pointer"
            />
          </div>
        </div>

        <hr className="border-stone-100" />

        {/* Teks Hero Beranda */}
        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#2C1E16]">Teks Hero Beranda (Update Harian)</h2>
            <p className="text-xs text-stone-500">
              Teks utama yang tampil di sisi kiri bagian atas halaman beranda pelanggan.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Judul Utama (Headline)</label>
            <input
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              placeholder="Contoh: Kopi segar untuk setiap momen santai."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">
              Subjudul / Kalimat Sapaan Harian
            </label>
            <textarea
              rows={2}
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              placeholder="Contoh: Fokus pada tujuanmu, biar kami yang siapkan kopinya."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        <hr className="border-stone-100" />

        {/* Pengaturan Kontak WA & IG */}
        <div className="space-y-4">
          <div>
            <h2 className="text-sm font-bold text-[#2C1E16]">Informasi Kontak Beranda</h2>
            <p className="text-xs text-stone-500">
              Nomor WhatsApp dan akun Instagram yang tampil di bagian Kontak Kami pada beranda.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">Judul Ajakan Kontak</label>
            <input
              type="text"
              value={contactTitle}
              onChange={(e) => setContactTitle(e.target.value)}
              placeholder="Contoh: Ada pertanyaan atau mau pesan banyak?"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700">
                Nomor WhatsApp (Awali 62)
              </label>
              <input
                type="text"
                value={contactWhatsapp}
                onChange={(e) => setContactWhatsapp(e.target.value)}
                placeholder="Contoh: 6281234567890"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-stone-700">Username Instagram</label>
              <input
                type="text"
                value={contactInstagram}
                onChange={(e) => setContactInstagram(e.target.value)}
                placeholder="Contoh: @perkopian.id"
                className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#2C1E16] text-amber-300 font-semibold text-sm rounded-2xl disabled:opacity-50 cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
        </button>
      </form>

      {/* Daftar Ulasan Pengunjung */}
      <div className="bg-white rounded-[1.75rem] border border-stone-200/80 p-6 sm:p-8 space-y-4 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-[#2C1E16]">Kelola Ulasan Pengunjung</h2>
          <p className="text-xs text-stone-500">
            Klik ikon pensil untuk mengedit nama, rating, atau komentar ulasan, atau ikon sampah untuk menghapus.
          </p>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-stone-500 py-4">Belum ada ulasan dari pengunjung.</p>
        ) : (
          <div className="divide-y divide-stone-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-4">
                {editingReviewId === rev.id ? (
                  <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                          Nama Pengulas
                        </label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                          Rating (1 - 5)
                        </label>
                        <select
                          value={editRating}
                          onChange={(e) => setEditRating(Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                        >
                          {[5, 4, 3, 2, 1].map((num) => (
                            <option key={num} value={num}>
                              {num} Bintang
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                        Komentar Ulasan
                      </label>
                      <textarea
                        rows={2}
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={cancelEditReview}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> Batal
                      </button>
                      <button
                        type="button"
                        disabled={updatingReview}
                        onClick={() => handleUpdateReview(rev.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#2C1E16] text-amber-300 text-xs font-semibold hover:bg-[#3e2a1f] disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        {updatingReview ? 'Menyimpan...' : 'Simpan Perubahan'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#2C1E16]">{rev.name}</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-600 text-xs font-bold">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" /> {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-xs text-stone-600">{rev.comment}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditReview(rev)}
                        className="p-2 text-amber-700 hover:bg-amber-50 rounded-xl transition-colors cursor-pointer"
                        title="Edit Ulasan"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(rev.id)}
                        className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Hapus Ulasan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}