<?php

namespace App\Http\Resources\Api\V1\Learner;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'status' => $this->status->value,
            'total_amount' => $this->total_amount,
            'currency' => $this->currency,
            'note' => $this->note,
            'items' => $this->whenLoaded('items', fn () => $this->items->map(fn ($item) => [
                'id' => $item->id,
                'course_id' => $item->course_id,
                'title_en' => $item->title_en,
                'title_mm' => $item->title_mm,
                'price' => $item->price,
                'quantity' => $item->quantity,
            ])->values()),
            'latest_payment' => $this->whenLoaded('latestPayment', fn () => $this->latestPayment ? new PaymentResource($this->latestPayment) : null),
            'created_at' => $this->created_at,
        ];
    }
}
