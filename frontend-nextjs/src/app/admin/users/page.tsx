'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  Trash2,
  UserCheck,
  Users,
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  X,
} from 'lucide-react';

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  is_verified: boolean;
  created_at: string;
}

export default function ManageAdminsPage() {
  const router = useRouter();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // State untuk Modal Reset Password
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const userRaw = localStorage.getItem('admin_user');
    if (!userRaw) {
      router.replace('/admin/login');
      return;
    }

    try {
      const user = JSON.parse(userRaw);
      if (user.role !== 'super_admin') {
        router.replace('/admin/menu');
        return;
      }
      fetchAdmins();
    } catch {
      router.replace('/admin/menu');
    }
  }, [router]);

  const fetchAdmins = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.get('/admin/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdmins(res.data.admins);
    } catch (err: any) {
      if (err.response?.status === 403) {
        router.replace('/admin/menu');
      } else {
        setError('Gagal memuat daftar admin.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id: number) => {
    setActionLoading(id);
    setMessage('');
    setError('');
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.patch(
        `/admin/users/${id}/verify`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message);
      setAdmins((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, is_verified: true } : item
        )
      );
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal memverifikasi admin.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Yakin ingin menghapus/menolak akun admin "${name}"?`)) return;

    setActionLoading(id);
    setMessage('');
    setError('');
    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.delete(`/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage(res.data.message);
      setAdmins((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal menghapus admin.');
    } finally {
      setActionLoading(null);
    }
  };

  const openResetModal = (admin: AdminUser) => {
    setResetTarget(admin);
    setNewPassword('perkopian123');
    setCopied(false);
  };

  const generateRandomPassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let pass = 'kopi-';
    for (let i = 0; i < 6; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(pass);
    setCopied(false);
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(newPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;

    setResetLoading(true);
    setMessage('');
    setError('');

    try {
      const token = localStorage.getItem('admin_token');
      const res = await api.patch(
        `/admin/users/${resetTarget.id}/reset-password`,
        { password: newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message);
      setResetTarget(null);
      setNewPassword('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal mereset password admin.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-amber-100 text-amber-800 rounded-2xl">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#2C1E16]">
              Kelola & Verifikasi Admin
            </h1>
            <p className="text-xs text-stone-500">
              Hanya Admin Utama Perkopian yang dapat melihat, menyetujui, dan mereset akses admin
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-100 text-stone-700 text-xs font-semibold">
          <Users className="w-4 h-4" />
          <span>Total Pendaftar: {admins.length}</span>
        </div>
      </div>

      {/* Notifikasi */}
      {message && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {message}
        </div>
      )}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Tabel Daftar Admin */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Memuat data admin...
          </div>
        ) : admins.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-stone-700">
              Belum ada pendaftaran admin baru
            </p>
            <p className="text-xs text-stone-500">
              Calon admin yang mendaftar melalui halaman /admin/register akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/70 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-3.5 px-6">Nama & Email</th>
                  <th className="py-3.5 px-6">Tanggal Daftar</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-sm">
                {admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-stone-50/60 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-bold text-[#2C1E16]">{admin.name}</p>
                      <p className="text-xs text-stone-500">{admin.email}</p>
                    </td>
                    <td className="py-4 px-6 text-xs text-stone-600">
                      {new Date(admin.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-4 px-6">
                      {admin.is_verified ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          <Clock className="w-3.5 h-3.5" />
                          Menunggu Verifikasi
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {!admin.is_verified && (
                          <button
                            type="button"
                            disabled={actionLoading === admin.id}
                            onClick={() => handleVerify(admin.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#2C1E16] hover:bg-stone-800 text-amber-300 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>
                              {actionLoading === admin.id ? 'Proses...' : 'Verifikasi'}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openResetModal(admin)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 transition-colors cursor-pointer"
                          title="Atur Ulang Password Admin"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>Reset Password</span>
                        </button>
                        <button
                          type="button"
                          disabled={actionLoading === admin.id}
                          onClick={() => handleDelete(admin.id, admin.name)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 border border-rose-200/70 transition-colors cursor-pointer disabled:opacity-50"
                          title="Hapus / Tolak Admin"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Reset Password */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl border border-stone-200 w-full max-w-md p-6 shadow-xl space-y-5">
            <div className="flex items-start justify-between border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl">
                  <KeyRound className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#2C1E16]">
                    Reset Password Admin
                  </h2>
                  <p className="text-xs text-stone-500">
                    {resetTarget.name} ({resetTarget.email})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-stone-600">
                    Password Baru
                  </label>
                  <button
                    type="button"
                    onClick={generateRandomPassword}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Acak Password</span>
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 text-sm font-mono rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    title="Salin Password"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span className="text-emerald-700">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-stone-500 mt-1.5">
                  Salin password di atas sebelum menyimpan untuk diberikan kepada admin yang bersangkutan.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={resetLoading}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#2C1E16] hover:bg-stone-800 text-white shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {resetLoading ? 'Menyimpan...' : 'Simpan Password Baru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}