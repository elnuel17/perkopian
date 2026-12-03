'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { CalendarDays, Clock, Edit3, MapPin, Plus, Save, Trash2, X } from 'lucide-react';

interface SpotItem {
  id: number;
  name: string;
  address: string;
  hours: string;
  open_days?: string | null;
  is_open: boolean;
  notes?: string | null;
  phone?: string | null;
  maps_url?: string | null;
  latitude?: string | number | null;
  longitude?: string | number | null;
}

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function AdminLocationPage() {
  const [spots, setSpots] = useState<SpotItem[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('08:00 - 23:00 WITA');
  const [selectedDays, setSelectedDays] = useState<string[]>(['Rabu', 'Kamis', 'Jumat']);
  const [isOpen, setIsOpen] = useState(true);
  const [notes, setNotes] = useState('');
  const [phone, setPhone] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const fetchSpots = () => {
    setLoading(true);
    api
      .get('/locations')
      .then((res) => {
        setSpots(res.data?.data || []);
      })
      .catch(() => {
        setIsError(true);
        setMessage('Gagal memuat daftar lokasi kedai.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSpots();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setAddress('');
    setHours('08:00 - 23:00 WITA');
    setSelectedDays(['Rabu', 'Kamis', 'Jumat']);
    setIsOpen(true);
    setNotes('');
    setPhone('');
    setMapsUrl('');
    setLatitude('');
    setLongitude('');
  };

  const toggleDay = (day: string) => {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleEdit = (spot: SpotItem) => {
    setEditingId(spot.id);
    setName(spot.name);
    setAddress(spot.address);
    setHours(spot.hours || '');
    setSelectedDays(
      spot.open_days
        ? spot.open_days.split(',').map((d) => d.trim()).filter(Boolean)
        : []
    );
    setIsOpen(Boolean(spot.is_open));
    setNotes(spot.notes || '');
    setPhone(spot.phone || '');
    setMapsUrl(spot.maps_url || '');
    setLatitude(spot.latitude !== null && spot.latitude !== undefined ? String(spot.latitude) : '');
    setLongitude(spot.longitude !== null && spot.longitude !== undefined ? String(spot.longitude) : '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setIsError(false);

    const payload = {
      name,
      address,
      hours,
      open_days: selectedDays.join(', '),
      is_open: isOpen,
      notes,
      phone,
      maps_url: mapsUrl,
      latitude: latitude || null,
      longitude: longitude || null,
    };

    try {
      if (editingId) {
        await api.put(`/admin/locations/${editingId}`, payload);
        setMessage('Lokasi & jadwal operasional berhasil diperbarui.');
      } else {
        await api.post('/admin/locations', payload);
        setMessage('Lokasi baru berhasil ditambahkan.');
      }
      resetForm();
      fetchSpots();
    } catch (err: any) {
      setIsError(true);
      setMessage(err?.response?.data?.message || 'Gagal menyimpan data lokasi.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (spot: SpotItem) => {
    try {
      await api.patch(`/admin/locations/${spot.id}/toggle`);
      fetchSpots();
    } catch {
      setIsError(true);
      setMessage('Gagal mengubah status buka/tutup.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus lokasi mangkal / kedai ini?')) return;
    try {
      await api.delete(`/admin/locations/${id}`);
      if (editingId === id) resetForm();
      fetchSpots();
      setMessage('Lokasi berhasil dihapus.');
    } catch {
      setIsError(true);
      setMessage('Gagal menghapus lokasi.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#2C1E16] flex items-center gap-2">
          <MapPin className="w-6 h-6 text-amber-700" />
          <span>Kelola Multi-Lokasi & Jadwal Mangkal</span>
        </h1>
        <p className="text-sm text-stone-500 mt-1">
          Atur lebih dari satu lokasi (misal Kedai Utama & Spot CFD Pagi) beserta hari operasional dan status buka masing-masing.
        </p>
      </div>

      {/* Form Tambah / Edit Lokasi */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[1.75rem] border border-stone-200/80 p-6 sm:p-8 space-y-5 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#2C1E16]">
            {editingId ? 'Edit Lokasi & Jadwal' : 'Tambah Lokasi / Spot Mangkal Baru'}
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

        {/* Status Buka & Jam */}
        <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="space-y-1.5">
            <span className="text-xs font-semibold text-stone-700 block">
              Status Lokasi Ini
            </span>
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                isOpen
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-rose-100 text-rose-800 border border-rose-200'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isOpen ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              />
              <span>
                {isOpen ? 'Sedang Buka (Klik untuk Tutup)' : 'Tutup (Klik untuk Buka)'}
              </span>
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-700" />
              <span>Jam Operasional *</span>
            </label>
            <input
              type="text"
              required
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="Contoh: 06:00 - 10:00 WITA (CFD)"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {/* Pilihan Hari Operasional */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-amber-700" />
            <span>Hari Operasional (Pilih hari mangkal/buka)</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const active = selectedDays.includes(day);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2C1E16] text-amber-300 border-[#2C1E16]'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-amber-400'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">
            Nama Lokasi / Spot *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Perkopian Main Spot atau Perkopian CFD Boulevard"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">
            Alamat Lengkap *
          </label>
          <textarea
            rows={2}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Jl. Perintis Kemerdekaan, Kota Makassar"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-stone-700">
            Catatan Fasilitas / Patokan Mangkal
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contoh: Depan gerbang utama CFD / Tersedia area indoor & outdoor"
            className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">
              Nomor Telepon / WhatsApp
            </label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="081234567890"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">
              Link Google Maps
            </label>
            <input
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/..."
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">
              Latitude (Opsional)
            </label>
            <input
              type="text"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              placeholder="-5.147665"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-stone-700">
              Longitude (Opsional)
            </label>
            <input
              type="text"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              placeholder="119.432732"
              className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#2C1E16] text-amber-300 font-semibold text-sm rounded-2xl disabled:opacity-50 cursor-pointer"
        >
          {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>
            {saving
              ? 'Menyimpan...'
              : editingId
              ? 'Simpan Perubahan Lokasi'
              : 'Tambah Lokasi Ini'}
          </span>
        </button>
      </form>

      {/* Daftar Lokasi yang Sudah Tersimpan */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-[#2C1E16]">
          Daftar Lokasi Aktif ({spots.length})
        </h2>

        {loading ? (
          <div className="p-8 bg-white rounded-3xl border border-stone-200/80 text-center text-sm text-stone-500">
            Memuat daftar lokasi...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {spots.map((spot) => (
              <div
                key={spot.id}
                className="bg-white rounded-3xl border border-stone-200/80 p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-base text-[#2C1E16]">{spot.name}</h3>
                    <button
                      type="button"
                      onClick={() => handleQuickToggle(spot)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        spot.is_open
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          spot.is_open ? 'bg-emerald-600' : 'bg-rose-600'
                        }`}
                      />
                      {spot.is_open ? 'Sedang Buka' : 'Tutup'}
                    </button>
                  </div>

                  {spot.open_days && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 text-xs font-semibold">
                      <CalendarDays className="w-3.5 h-3.5 text-amber-700" />
                      <span>Hari: {spot.open_days}</span>
                    </div>
                  )}

                  <p className="text-xs text-stone-600 leading-relaxed">{spot.address}</p>

                  <p className="text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-700" />
                    <span>{spot.hours}</span>
                  </p>

                  {spot.notes && <p className="text-xs text-stone-400">{spot.notes}</p>}
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(spot)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 hover:bg-amber-100 text-xs font-semibold cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(spot.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}