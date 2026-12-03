<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $query = Order::with(['items', 'payment', 'spot'])->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return OrderResource::collection($query->paginate(20));
    }

    public function updateStatus(Request $request, Order $order)
    {
        $request->validate([
            'status' => ['required', 'in:pending_payment,paid,preparing,ready,completed,cancelled,expired'],
        ]);

        $updates = ['status' => $request->status];
        if ($request->status === 'paid' && ! $order->paid_at) {
            $updates['paid_at'] = now();
            $order->payment?->update(['status' => 'paid', 'paid_at' => now()]);
        }

        $order->update($updates);
        return new OrderResource($order->fresh(['items', 'payment', 'spot']));
    }
}