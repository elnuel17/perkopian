'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api, formatRupiah, getImageUrl } from '@/lib/api';
import { Order } from '@/types';
import {
  QrCode,
  Clock,
  CheckCircle2,
  Coffee,
  ArrowLeft,
  MessageCircle,
  Receipt,
  AlertCircle,
} from 'lucide-react';

function OrderPaymentContent() {
  const params = useParams();
  const code = params?.code as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [qrisImage, setQrisImage] = useState<string | null>(null);
  const [storeWhatsapp, setStoreWhatsapp] = useState<string>('6281234567890');
  const [storeName, setStoreName] = useState<string>('Perkopian');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!code) return;

    const fetchData = async () => {
      try {
        const [orderRes, settingRes] = await Promise.all([
          api.get(`/orders/${code}`),
          api.get('/settings'),
        ]);

        setOrder(orderRes.data?.data ?? orderRes.data);

        const settingData = settingRes.data?.data ?? settingRes.data;
        if (settingData?.qris) {
          setQrisImage(getImageUrl(settingData.qris));
        }
        if (settingData?.contact_whatsapp) {
          setStoreWhatsapp(settingData.contact_whatsapp);
        }
        if (settingData?.site_name) {
          setStoreName(settingData.site_name);
        }
      } catch (err: any) {
        setError(
          err?.response?.data?.message || 'Pesanan tidak ditemukan atau sudah kedaluwarsa.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Auto-refresh status pesanan setiap 8 detik
    const interval = setInterval(async () => {
      try {
        const res = await api.get(`/orders/${code}`);
        setOrder(res.data?.data ?? res.data);
      } catch {}
    }, 8000);

    return () => clearInterval(interval);
  }, [code]);

  if (loading) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center text-sm text-stone-500">
        Memuat rincian pembayaran QRIS...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-[#2C1E16]">Pesanan Tidak Ditemukan</h1>
        <p className="text-sm text-stone-500">{error}</p>
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#2C1E16] text-white text-sm font-semibold rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Menu
        </Link>
      </div>
    );
  }

  const isPending = order.status === 'pending_payment';
  const isExpired = order.status === 'expired' || order.status === 'cancelled';

  const whatsappText = encodeURIComponent(
    `Halo ${storeName}, saya ingin konfirmasi pembayaran QRIS untuk pesanan:\n` +
      `• Kode Pesanan: *${order.order_code}*\n` +
      `• Nama: ${order.customer_name}\n` +
      `• Total: *${formatRupiah(order.total_amount)}*\n` +
      `Berikut saya lampirkan bukti transfernya.`
  );

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      <Link
        href="/menu"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-[#2C1E16]"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Daftar Menu
      </Link>

      <div className="bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Header Kode & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
              <Receipt className="w-3.5 h-3.5" /> #{order.order_code}
            </span>
            <h1 className="text-lg font-bold text-[#2C1E16] mt-0.5">
              Pembayaran QRIS {storeName}
            </h1>
          </div>

          {isPending ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              <Clock className="w-3.5 h-3.5" /> Menunggu Pembayaran
            </span>
          ) : isExpired ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
              <AlertCircle className="w-3.5 h-3.5" /> Dibatalkan / Kedaluwarsa
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" /> Pembayaran Diterima
            </span>
          )}
        </div>

        {/* Nominal Pembayaran */}
        <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 text-center space-y-1">
          <p className="text-xs font-medium text-stone-600">Total yang Harus Dibayar</p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#2C1E16]">
            {formatRupiah(order.total_amount)}
          </p>
          <p className="text-[11px] text-stone-500">
            Atas nama pemesan: <strong className="text-stone-700">{order.customer_name}</strong>
          </p>
        </div>

        {/* Tampilan Barcode QRIS Penjual */}
        {isPending && (
          <div className="space-y-4 text-center">
            {qrisImage ? (
              <div className="inline-block bg-white p-4 rounded-3xl border-2 border-stone-200 shadow-xs">
                <img
                  src={qrisImage}
                  alt="Barcode QRIS Pembayaran"
                  className="w-64 h-64 sm:w-72 sm:h-72 object-contain mx-auto rounded-xl"
                />
              </div>
            ) : (
              <div className="p-8 rounded-2xl bg-stone-50 border border-dashed border-stone-300 text-stone-500 space-y-2">
                <QrCode className="w-10 h-10 mx-auto text-stone-400" />
                <p className="text-xs font-semibold">
                  Barcode QRIS belum diunggah oleh admin kedai.
                </p>
                <p className="text-[11px]">
                  Silakan lakukan pembayaran langsung di kasir atau hubungi WhatsApp kedai.
                </p>
              </div>
            )}

            <p className="text-xs text-stone-500 max-w-sm mx-auto leading-relaxed">
              Scan barcode QRIS di atas menggunakan aplikasi m-Banking atau e-Wallet (GoPay, OVO, DANA, ShopeePay), lalu kirimkan bukti bayar agar pesanan segera diracik.
            </p>

            <a
              href={`https://wa.me/${storeWhatsapp.replace(/\D/g, '')}?text=${whatsappText}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition-all inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Kirim Bukti Pembayaran via WhatsApp</span>
            </a>
          </div>
        )}

        {/* Jika sudah dibayar / sedang diracik */}
        {!isPending && !isExpired && (
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
            <Coffee className="w-8 h-8 text-emerald-700 mx-auto" />
            <p className="text-sm font-bold text-emerald-900">
              Terima kasih! Pembayaran Anda telah dikonfirmasi.
            </p>
            <p className="text-xs text-emerald-700">
              Status pesanan saat ini: <strong className="uppercase">{order.status}</strong>. Halaman ini diperbarui otomatis.
            </p>
          </div>
        )}

        {/* Rincian Item Pesanan */}
        <div className="pt-4 border-t border-stone-100 space-y-2.5">
          <p className="text-xs font-bold text-stone-700">Rincian Pesanan</p>
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between text-xs text-stone-600">
              <span>
                {item.quantity}x {item.menu_name}
              </span>
              <span className="font-semibold text-[#2C1E16]">
                {formatRupiah(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function OrderPaymentPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-lg mx-auto px-4 py-20 text-center text-sm text-stone-500">
          Memuat halaman pembayaran...
        </div>
      }
    >
      <OrderPaymentContent />
    </Suspense>
  );
}