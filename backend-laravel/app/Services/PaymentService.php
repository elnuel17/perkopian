<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Payment;
use Illuminate\Support\Str;

class PaymentService
{
    public function createQrisPayment(Order $order): Payment
    {
        $externalId = 'QRIS-' .$order->order_code . '-' . strtoupper(Str::random(4));
        $qrString = "00020101021226590013ID.PERKOPIAN.WWW01189360000000000000000215{$order->order_code}520458125303360540{$order->total_amount}5802ID5909PERKOPIAN6008MAKASSAR6304ABCD";
        $qrUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' . urlencode($qrString);

        return Payment::create([
            'order_id' => $order->id,
            'provider' => 'qris_simulator',
            'external_id' => $externalId,
            'payment_type' => 'qris',
            'amount' => $order->total_amount,
            'status' => 'pending',
            'qr_string' => $qrString,
            'qr_url' => $qrUrl,
            'payload' => ['generated_at' => now()->toIso8601String()],
        ]);
    }
}