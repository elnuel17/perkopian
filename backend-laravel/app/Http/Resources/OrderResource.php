<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_code' => $this->order_code,
            'customer_name' => $this->customer_name,
            'customer_phone' => $this->customer_phone,
            'notes' => $this->notes,
            'total_amount' => $this->total_amount,
            'status' => $this->status,
            'expires_at' => $this->expires_at?->toIso8601String(),
            'paid_at' => $this->paid_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'spot' => $this->whenLoaded('spot', fn () =>$this->spot ? [
                'id' => $this->spot->id,
                'name' => $this->spot->name,
                'address' => $this->spot->address,
                'maps_url' => $this->spot->maps_url,
            ] : null),
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'menu_id' => $item->menu_id,
                'menu_name' => $item->menu_name,
                'price' => $item->price,
                'quantity' => $item->quantity,
                'subtotal' => $item->subtotal,
                'notes' => $item->notes,
            ])),
            'payment' => $this->whenLoaded('payment', fn () =>$this->payment ? [
                'id' => $this->payment->id,
                'provider' => $this->payment->provider,
                'external_id' => $this->payment->external_id,
                'payment_type' => $this->payment->payment_type,
                'amount' => $this->payment->amount,
                'status' => $this->payment->status,
                'qr_string' => $this->payment->qr_string,
                'qr_url' => $this->payment->qr_url,
                'paid_at' => $this->payment->paid_at?->toIso8601String(),
            ] : null),
        ];
    }
}