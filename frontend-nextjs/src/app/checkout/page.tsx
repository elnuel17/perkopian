'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, formatRupiah } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, updateQuantity, removeItem, clearCart, getTotalPrice } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    // Validasi tambahan jika No. WhatsApp diisi tapi kurang dari 9 digit
    if (customerPhone && customerPhone.length < 9) {
      alert('Nomor WhatsApp minimal 9 digit angka.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer_name: customerName,
        customer_phone: customerPhone || null,
        notes: notes || null,
        items: items.map((i) => ({
          menu_id: i.menu.id,
          quantity: i.quantity,
          notes: i.notes || null,
        })),
      };

      const res = await api.post('/orders', payload);
      const orderCode = res.data.data?.order_code;
      clearCart();
      router.push(`/orders/${orderCode}`);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Gagal membuat pesanan.';
      if (msg.includes('menu_id is invalid')) {
        alert(
          'Beberapa menu di keranjang sudah tidak tersedia atau diperbarui. Keranjang akan dikosongkan, silakan pilih menu kembali.'
        );
        clearCart();
        router.push('/menu');
      } else {
        alert(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-[#2C1E16]">Keranjang Masih Kosong</h1>
        <p className="text-sm text-stone-500">
          Pilih kopi atau minuman favoritmu terlebih dahulu sebelum melanjutkan pembayaran.
        </p>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#2C1E16] hover:bg-stone-800 text-white text-sm font-semibold rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Lihat Daftar Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-[#2C1E16] mb-6">Ringkasan Pesanan</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Daftar Item */}
        <div className="lg:col-span-2 space-y-3">
          {items.map(({ menu, quantity }) => (
            <div
              key={menu.id}
              className="bg-white rounded-2xl border border-stone-200/80 p-4 shadow-sm flex items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-semibold text-base text-[#2C1E16]">{menu.name}</h3>
                <p className="text-sm text-stone-500">{formatRupiah(menu.price)}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center bg-stone-100 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(menu.id, quantity - 1)}
                    className="p-1.5 text-stone-600 hover:text-black cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm font-semibold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(menu.id, quantity + 1)}
                    className="p-1.5 text-stone-600 hover:text-black cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(menu.id)}
                  className="p-2 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Form Pemesan */}
        <form
          onSubmit={handleCheckout}
          className="bg-white rounded-3xl border border-stone-200/80 p-6 shadow-sm space-y-5 h-fit"
        >
          <h2 className="font-bold text-lg text-[#2C1E16]">Detail Pemesan</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Nama Panggilan *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Budi"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                No. WhatsApp (Opsional)
              </label>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={15}
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="0812xxxxxxxx"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Catatan untuk Barista
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Less sugar, es dipisah..."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
            <span className="text-sm text-stone-500">Total Pembayaran</span>
            <span className="text-xl font-bold text-[#2C1E16]">
              {formatRupiah(getTotalPrice())}
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#2C1E16] hover:bg-stone-800 text-white text-sm font-semibold rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Memproses...' : 'Lanjut Pembayaran QRIS'}
          </button>
        </form>
      </div>
    </div>
  );
}