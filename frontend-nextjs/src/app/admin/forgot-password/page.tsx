'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { KeyRound, ArrowLeft } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('admin@perkopian.id');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      setLoading(false);
      return;
    }

    try {
      const res = await api.post('/admin/reset-password', {
        email,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setSuccess(res.data.message || 'Password berhasil diperbarui. Silakan login kembali.');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Gagal mereset password. Pastikan email terdaftar.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <form
        onSubmit={handleReset}
        className="bg-white rounded-3xl border border-stone-200/80 p-8 shadow-sm space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          <span className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl">
            <KeyRound className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[#2C1E16]">Reset Password</h1>
            <p className="text-xs text-stone-500">Perbarui kata sandi akun admin</p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
            {success}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Email Admin
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Password Baru
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 mb-1.5">
              Konfirmasi Password Baru
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password baru"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#2C1E16] hover:bg-stone-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
        </button>

        <div className="pt-2 text-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-[#2C1E16]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke halaman login
          </Link>
        </div>
      </form>
    </div>
  );
}