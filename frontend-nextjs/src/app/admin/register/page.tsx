'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { UserPlus, CheckCircle2 } from 'lucide-react';

export default function AdminRegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await api.post('/admin/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccess(res.data.message);
      setName('');
      setEmail('');
      setPassword('');
      setPasswordConfirmation('');
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) {
        const firstError = Object.values(errors)[0] as string[];
        setError(firstError[0]);
      } else {
        setError(err.response?.data?.message || 'Gagal melakukan pendaftaran.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <form
        onSubmit={handleRegister}
        className="bg-white rounded-3xl border border-stone-200/80 p-8 shadow-sm space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          <span className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl">
            <UserPlus className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[#2C1E16]">Daftar Admin</h1>
            <p className="text-xs text-stone-500">
              Pendaftaran memerlukan verifikasi Admin Utama
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        {success ? (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-3 text-center">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="text-xs font-medium leading-relaxed">{success}</p>
            <Link
              href="/admin/login"
              className="inline-block mt-2 px-4 py-2 bg-[#2C1E16] text-white text-xs font-semibold rounded-xl"
            >
              Kembali ke Halaman Login
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  placeholder="Ulangi password"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-[#2C1E16] hover:bg-stone-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
            >
              {loading ? 'Mendaftarkan...' : 'Ajukan Pendaftaran Admin'}
            </button>

            <div className="pt-2 text-center border-t border-stone-100">
              <p className="text-xs text-stone-500">
                Sudah punya akun terverifikasi?{' '}
                <Link
                  href="/admin/login"
                  className="font-semibold text-amber-700 hover:text-amber-800 hover:underline"
                >
                  Login di sini
                </Link>
              </p>
            </div>
          </>
        )}
      </form>
    </div>
  );
}