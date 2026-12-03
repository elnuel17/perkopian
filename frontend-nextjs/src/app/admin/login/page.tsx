'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@perkopian.id');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.post('/admin/login', { email, password });
      localStorage.setItem('admin_token', res.data.token);
      // Simpan info user & role untuk pengecekan menu Super Admin
      localStorage.setItem('admin_user', JSON.stringify(res.data.user));
      router.push('/admin/menu');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Email atau password admin tidak sesuai.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <form
        onSubmit={handleLogin}
        className="bg-white rounded-3xl border border-stone-200/80 p-8 shadow-sm space-y-6"
      >
        <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
          <span className="p-2.5 bg-amber-100 text-amber-800 rounded-2xl">
            <Lock className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[#2C1E16]">Login Admin</h1>
            <p className="text-xs text-stone-500">Khusus pengelola kedai Perkopian</p>
          </div>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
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
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-stone-600">
                Password
              </label>
              <Link
                href="/admin/forgot-password"
                className="text-xs font-medium text-amber-700 hover:text-amber-800 hover:underline"
              >
                Lupa password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-[#2C1E16] hover:bg-stone-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Memverifikasi...' : 'Masuk ke Dashboard'}
        </button>

        <div className="pt-2 text-center border-t border-stone-100">
          <p className="text-xs text-stone-500">
            Ingin bergabung menjadi admin kedai?{' '}
            <Link
              href="/admin/register"
              className="font-semibold text-amber-700 hover:text-amber-800 hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}