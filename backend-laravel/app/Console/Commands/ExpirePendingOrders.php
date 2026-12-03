<?php

namespace App\Console\Commands;

use App\Models\Order;
use Illuminate\Console\Command;

class ExpirePendingOrders extends Command
{
    protected $signature = 'orders:expire-pending';
    protected $description = 'Menandai pesanan pending_payment yang melewati batas waktu menjadi expired';

    public function handle(): int
    {
        $expiredOrders = Order::where('status', 'pending_payment')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->get();

        foreach ($expiredOrders as $order) {
            $order->update(['status' => 'expired']);
            $order->payment?->update(['status' => 'expired']);
        }

        $this->info("Berhasil memperbarui {$expiredOrders->count()} pesanan kadaluarsa.");
        return self::SUCCESS;
    }
}