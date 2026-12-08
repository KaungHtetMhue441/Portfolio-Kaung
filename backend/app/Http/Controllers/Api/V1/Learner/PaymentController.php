<?php

namespace App\Http\Controllers\Api\V1\Learner;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Learner\SubmitPaymentRequest;
use App\Http\Resources\Api\V1\Learner\PaymentResource;
use App\Models\Order;
use App\Models\Payment;
use App\Services\PaymentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends ApiController
{
    public function __construct(private readonly PaymentService $paymentService) {}

    public function index(Request $request): JsonResponse
    {
        $payments = Payment::query()
            ->where('user_id', $request->user()->id)
            ->with('order')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 10));

        return $this->paginated(PaymentResource::class, $payments);
    }

    public function store(SubmitPaymentRequest $request, Order $order): JsonResponse
    {
        $payment = $this->paymentService->submitPayment(
            $order,
            $request->user(),
            $request->validated(),
            $request->file('proof')
        );

        return $this->success(new PaymentResource($payment->load('order')), 'Payment submitted for review.', 201);
    }

    public function show(Request $request, Payment $payment): JsonResponse
    {
        abort_unless($payment->user_id === $request->user()->id, 403);

        return $this->success(new PaymentResource($payment->load(['order', 'proofs'])));
    }
}
