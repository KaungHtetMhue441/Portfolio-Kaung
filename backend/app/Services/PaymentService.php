<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Payment;
use App\Models\PaymentProof;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    /**
     * Submit a payment attempt for a pending order. The amount and currency
     * are verified against the order server-side; proof is stored privately.
     */
    public function submitPayment(Order $order, User $user, array $data, UploadedFile $proof): Payment
    {
        if ($order->user_id !== $user->id) {
            throw ValidationException::withMessages([
                'order' => 'This order does not belong to you.',
            ]);
        }

        if ($order->status !== OrderStatus::Pending) {
            throw ValidationException::withMessages([
                'order' => 'This order is no longer pending payment.',
            ]);
        }

        $hasPending = $order->payments()->where('status', PaymentStatus::Pending)->exists();
        if ($hasPending) {
            throw ValidationException::withMessages([
                'payment' => 'A payment for this order is already awaiting review.',
            ]);
        }

        // Never trust client amounts — must match the order total exactly.
        if ((int) $data['amount'] !== $order->total_amount) {
            throw ValidationException::withMessages([
                'amount' => 'The payment amount does not match the order total.',
            ]);
        }

        $currency = strtoupper($data['currency'] ?? $order->currency);
        if ($currency !== $order->currency) {
            throw ValidationException::withMessages([
                'currency' => 'The payment currency does not match the order currency.',
            ]);
        }

        return DB::transaction(function () use ($order, $user, $data, $proof, $currency) {
            $path = $proof->store('payment-proofs', 'local');

            $payment = Payment::create([
                'order_id' => $order->id,
                'user_id' => $user->id,
                'method' => $data['method'],
                'status' => PaymentStatus::Pending,
                'amount' => $order->total_amount,
                'currency' => $currency,
                'transaction_reference' => $data['transaction_reference'] ?? null,
                'submitted_at' => now(),
            ]);

            PaymentProof::create([
                'payment_id' => $payment->id,
                'file_path' => $path,
                'original_name' => $proof->getClientOriginalName(),
                'mime_type' => $proof->getMimeType(),
                'file_size' => $proof->getSize(),
            ]);

            return $payment->load('proofs');
        });
    }
}
