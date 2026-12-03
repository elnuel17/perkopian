<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Menu;
use App\Models\Order;
use App\Models\Spot;
use App\Services\PaymentService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function __construct(private PaymentService $paymentService) {}

    public function store(StoreOrderRequest $request)
    {
        $data = $request->validated();

        $order = DB::transaction(function () use ($data) {
            $spotId = $data['spot_id'] ?? Spot::value('id');
            $totalAmount = 0;
            $preparedItems = [];

            foreach ($data['items'] as $item) {
                $menu = Menu::where('id', $item['menu_id'])
                    ->where('is_available', true)
                    ->firstOrFail();

                $subtotal = $menu->price * $item['quantity'];
                $totalAmount += $subtotal;

                $preparedItems[] = [
                    'menu_id' => $menu->id,
                    'menu_name' => $menu->name,
                    'price' => $menu->price,
                    'quantity' => $item['quantity'],
                    'subtotal' => $subtotal,
                    'notes' => $item['notes'] ?? null,
                ];
            }

            $order = Order::create([
                'order_code' => 'PKP-' . now()->format('Ymd') . '-' . strtoupper(Str::random(4)),
                'spot_id' => $spotId,
                'customer_name' => $data['customer_name'],
                'customer_phone' => $data['customer_phone'] ?? null,
                'notes' => $data['notes'] ?? null,
                'total_amount' => $totalAmount,
                'status' => 'pending_payment',
                'expires_at' => now()->addMinutes(15),
            ]);

            $order->items()->createMany($preparedItems);
            $this->paymentService->createQrisPayment($order);

            return $order->load(['spot', 'items', 'payment']);
        });

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }

    public function show(string $code)
    {
        $order = Order::with(['spot', 'items', 'payment'])
            ->where('order_code', $code)
            ->firstOrFail();

        if ($order->status === 'pending_payment' && $order->expires_at && $order->expires_at->isPast()) {
            $order->update(['status' => 'expired']);
            $order->payment?->update(['status' => 'expired']);
        }

        return new OrderResource($order->fresh(['spot', 'items', 'payment']));
    }
}