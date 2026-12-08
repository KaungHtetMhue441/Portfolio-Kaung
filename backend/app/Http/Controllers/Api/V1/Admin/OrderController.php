<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\Api\V1\Admin\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $orders = Order::query()
            ->with(['user', 'items', 'payments'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('order_number', 'like', '%'.$request->string('search').'%')
                    ->orWhereHas('user', fn ($u) => $u->where('email', 'like', '%'.$request->string('search').'%')
                        ->orWhere('name', 'like', '%'.$request->string('search').'%'));
            }))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(OrderResource::class, $orders);
    }

    public function show(Order $order): JsonResponse
    {
        return $this->success(new OrderResource($order->load(['user', 'items', 'payments.proofs', 'payments.reviewer'])));
    }
}
