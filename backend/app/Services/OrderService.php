<?php

namespace App\Services;

use App\Enums\EnrollmentStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderService
{
    /**
     * Create an order for a paid course. Prices are always taken from the
     * database — never from the client.
     */
    public function createOrder(User $user, int $courseId, ?string $note = null): Order
    {
        $course = Course::published()->findOrFail($courseId);

        if ($course->isFree()) {
            throw ValidationException::withMessages([
                'course_id' => 'This is a free course. Enroll directly instead of creating an order.',
            ]);
        }

        $alreadyEnrolled = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('status', EnrollmentStatus::Active)
            ->exists();

        if ($alreadyEnrolled) {
            throw ValidationException::withMessages([
                'course_id' => 'You are already enrolled in this course.',
            ]);
        }

        $hasOpenOrder = Order::where('user_id', $user->id)
            ->where('status', OrderStatus::Pending)
            ->whereHas('items', fn ($q) => $q->where('course_id', $course->id))
            ->exists();

        if ($hasOpenOrder) {
            throw ValidationException::withMessages([
                'course_id' => 'You already have a pending order for this course.',
            ]);
        }

        return DB::transaction(function () use ($user, $course, $note) {
            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => $this->generateOrderNumber(),
                'status' => OrderStatus::Pending,
                'total_amount' => $course->price,
                'currency' => $course->currency ?? 'MMK',
                'note' => $note,
            ]);

            $order->items()->create([
                'course_id' => $course->id,
                'title_en' => $course->title_en,
                'title_mm' => $course->title_mm,
                'price' => $course->price,
                'quantity' => 1,
            ]);

            return $order->load('items');
        });
    }

    /**
     * Approve a pending payment: marks it approved, marks the order paid and
     * creates enrollments for every item — atomically and idempotently.
     */
    public function approvePayment(Payment $payment, User $admin): Payment
    {
        return DB::transaction(function () use ($payment, $admin) {
            // Lock the payment and its order rows for the duration.
            $payment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();
            $order = Order::whereKey($payment->order_id)->lockForUpdate()->firstOrFail();

            if ($payment->status === PaymentStatus::Approved) {
                return $payment; // idempotent — already processed
            }

            if ($payment->status !== PaymentStatus::Pending) {
                throw ValidationException::withMessages([
                    'payment' => 'Only pending payments can be approved.',
                ]);
            }

            if ($order->status === OrderStatus::Paid) {
                throw ValidationException::withMessages([
                    'order' => 'This order is already paid.',
                ]);
            }

            // Verify the paid amount/currency matches the order total.
            if ($payment->amount !== $order->total_amount || $payment->currency !== $order->currency) {
                throw ValidationException::withMessages([
                    'amount' => 'Payment amount or currency does not match the order total.',
                ]);
            }

            $payment->update([
                'status' => PaymentStatus::Approved,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ]);

            $order->update(['status' => OrderStatus::Paid]);

            foreach ($order->items as $item) {
                $enrollment = Enrollment::firstOrCreate(
                    ['user_id' => $order->user_id, 'course_id' => $item->course_id],
                    ['order_id' => $order->id, 'status' => EnrollmentStatus::Active, 'enrolled_at' => now()]
                );

                // Reactivate a previously cancelled enrollment on repurchase.
                if (! $enrollment->wasRecentlyCreated && $enrollment->status !== EnrollmentStatus::Active) {
                    $enrollment->update(['status' => EnrollmentStatus::Active, 'order_id' => $order->id]);
                }
            }

            return $payment->fresh(['order', 'user', 'reviewer', 'proofs']);
        });
    }

    /**
     * Reject a pending payment. The order stays pending so the learner can
     * submit a new payment attempt. Payment history is never deleted.
     */
    public function rejectPayment(Payment $payment, User $admin, string $reason): Payment
    {
        return DB::transaction(function () use ($payment, $admin, $reason) {
            $payment = Payment::whereKey($payment->id)->lockForUpdate()->firstOrFail();

            if ($payment->status === PaymentStatus::Approved) {
                throw ValidationException::withMessages([
                    'payment' => 'An approved payment cannot be rejected.',
                ]);
            }

            if ($payment->status === PaymentStatus::Rejected) {
                return $payment; // idempotent
            }

            $payment->update([
                'status' => PaymentStatus::Rejected,
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
                'rejection_reason' => $reason,
            ]);

            return $payment->fresh(['order', 'user', 'reviewer', 'proofs']);
        });
    }

    private function generateOrderNumber(): string
    {
        do {
            $number = 'ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(6));
        } while (Order::where('order_number', $number)->exists());

        return $number;
    }
}
