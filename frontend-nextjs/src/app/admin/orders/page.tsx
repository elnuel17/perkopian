'use client';

import { useEffect, useState } from 'react';
import { api, formatRupiah } from '@/lib/api';
import { Order } from '@/types';
import { RefreshCw, User, Phone, Receipt } from 'lucide-react';

const statusLabels: Record<string, { label: string; color: string }> = {
  pending_payment: { label: 'Menunggu Bayar', color: 'bg-amber-100 text-amber-800' },
  paid: { label: 'Sudah Dibayar', color: 'bg-sky-100 text-sky-800' },
  preparing: { label: 'Sedang Diracik', color: 'bg-orange-100 text-orange-800' },
  ready: { label: 'Siap Diambil', color: 'bg-emerald-100 text-emerald-800' },
  completed: { label: 'Selesai', color: 'bg-stone-200 text-stone-700' },
  cancelled: { label: 'Dibatalkan', color: 'bg-rose-100 text-rose-700' },
  expired: { label: 'Kedaluwarsa', color: 'bg-stone-100 text-stone-400' },
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    try {
      const res = await api.get('/admin/orders');
      setOrders(res.data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 8000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (orderId: number, status: string) => {
    await api.patch(`/admin/orders/${orderId}/status`, { status });
    loadOrders();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2C1E16]">Daftar Pesanan Pelanggan</h1>
          <p className="text-sm text-stone-500 mt-1">
            Otomatis diperbarui setiap 8 detik. Ubah status saat pesanan sedang diracik atau siap diambil.
          </p>
        </div>

        <button
          onClick={loadOrders}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-stone-200 hover:bg-stone-50 text-[#2C1E16] text-xs font-semibold rounded-2xl shadow-xs cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Muat Ulang
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-stone-500 bg-white rounded-3xl border border-stone-200">
          Memuat data pesanan...
        </div>
      ) : orders.length === 0 ? (
        <div className="p-10 text-center text-sm text-stone-500 bg-white rounded-3xl border border-stone-200">
          Belum ada pesanan masuk saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {orders.map((order) => {
            const badge = statusLabels[order.status] || statusLabels.pending_payment;
            return (
              <div
                key={order.id}
                className="card-3d bg-white rounded-[1.75rem] border border-stone-200/80 p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
                        <Receipt className="w-3.5 h-3.5" /> #{order.order_code}
                      </span>
                      <h3 className="font-bold text-base text-[#2C1E16] mt-0.5 flex items-center gap-1.5">
                        <User className="w-4 h-4 text-stone-400" /> {order.customer_name}
                      </h3>
                      {order.customer_phone && (
                        <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" /> {order.customer_phone}
                        </p>
                      )}
                    </div>

                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  <div className="bg-stone-50 rounded-2xl p-3.5 space-y-2">
                    {order.items?.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs">
                        <span className="text-stone-700 font-medium">
                          {item.quantity}x {item.menu_name}
                          {item.notes && (
                            <span className="text-stone-400 italic"> ({item.notes})</span>
                          )}
                        </span>
                        <span className="font-semibold text-[#2C1E16]">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-stone-200/80 flex justify-between text-sm font-bold text-[#2C1E16]">
                      <span>Total</span>
                      <span className="text-orange-600">
                        {formatRupiah(order.total_amount)}
                      </span>
                    </div>
                  </div>

                  {order.notes && (
                    <p className="text-xs text-stone-500 italic">
                      Catatan: &ldquo;{order.notes}&rdquo;
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-stone-500">Ubah Status:</span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-semibold bg-white text-[#2C1E16] focus:outline-none focus:ring-2 focus:ring-orange-400 cursor-pointer"
                  >
                    <option value="pending_payment">Menunggu Bayar</option>
                    <option value="paid">Sudah Dibayar</option>
                    <option value="preparing">Sedang Diracik</option>
                    <option value="ready">Siap Diambil</option>
                    <option value="completed">Selesai</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}