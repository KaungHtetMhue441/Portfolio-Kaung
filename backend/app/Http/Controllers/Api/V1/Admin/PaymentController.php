<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\RejectPaymentRequest;
use App\Http\Resources\Api\V1\Admin\PaymentResource;
use App\Models\Payment;
use App\Services\OrderService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends ApiController
{
    public function __construct(private readonly OrderService $orderService) {}

    public function index(Request $request): JsonResponse
    {
        $payments = Payment::query()
            ->with(['user', 'order', 'proofs'])
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('method'), fn ($q) => $q->where('method', $request->string('method')))
            ->when($request->filled('order_id'), fn ($q) => $q->where('order_id', $request->integer('order_id')))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(PaymentResource::class, $payments);
    }

    public function show(Payment $payment): JsonResponse
    {
        return $this->success(new PaymentResource($payment->load(['user', 'order', 'reviewer', 'proofs'])));
    }

    public function approve(Payment $payment): JsonResponse
    {
        $payment = $this->orderService->approvePayment($payment, request()->user());

        return $this->success(new PaymentResource($payment), 'Payment approved. Enrollment created.');
    }

    public function reject(RejectPaymentRequest $request, Payment $payment): JsonResponse
    {
        $payment = $this->orderService->rejectPayment(
            $payment,
            $request->user(),
            $request->validated('rejection_reason')
        );

        return $this->success(new PaymentResource($payment), 'Payment rejected.');
    }
}
