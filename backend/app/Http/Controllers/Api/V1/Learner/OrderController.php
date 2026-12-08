<?php

namespace App\Http\Controllers\Api\V1\Learner;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Learner\StoreOrderRequest;
use App\Http\Resources\Api\V1\Learner\OrderResource;
use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends ApiController
{
    public function __construct(private readonly OrderService $orderService) {}

    public function index(Request $request): JsonResponse
    {
        $orders = Order::query()
            ->where('user_id', $request->user()->id)
            ->with(['items', 'latestPayment'])
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 10));

        return $this->paginated(OrderResource::class, $orders);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $order = $this->orderService->createOrder(
            $request->user(),
            $request->integer('course_id'),
            $request->input('note')
        );

        return $this->success(new OrderResource($order), 'Order created.', 201);
    }

    public function show(Request $request, Order $order): JsonResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);

        return $this->success(new OrderResource($order->load(['items', 'payments.proofs', 'latestPayment'])));
    }
}
