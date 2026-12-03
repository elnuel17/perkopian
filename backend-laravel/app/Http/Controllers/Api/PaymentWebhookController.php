<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function handle(Request $request)
    {
        $request->validate([
            'order_code' => ['required', 'string'],
            'status' => ['required', 'in:paid,expired,failed'],
        ]);

        $order = Order::with(['payment', 'items', 'spot'])
            ->where('order_code', $request->order_code)
            ->firstOrFail();

        if ($request->status === 'paid' && $order->status === 'pending_payment') {
            $now = now();
            $order->update([
                'status' => 'paid',
                'paid_at' => $now,
            ]);

            $order->payment?->update([
                'status' => 'paid',
                'paid_at' => $now,
                'payload' => $request->all(),
            ]);
        } elseif (in_array($request->status, ['expired', 'failed']) && $order->status === 'pending_payment') {
            $order->update(['status' => $request->status]);
            $order->payment?->update(['status' => $request->status]);
        }

        return new OrderResource($order->fresh(['spot', 'items', 'payment']));
    }
}