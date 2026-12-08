<?php

namespace Tests\Feature;

use App\Enums\CourseStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\UserRole;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PaymentApiTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    private function learner(): User
    {
        return User::factory()->create(['role' => UserRole::Learner]);
    }

    private function paidCourse(int $price = 50000): Course
    {
        return Course::create([
            'title_en' => 'Paid Course',
            'slug' => 'paid-course-'.fake()->unique()->numberBetween(1, 99999),
            'status' => CourseStatus::Published,
            'price' => $price,
            'currency' => 'MMK',
            'level' => 'beginner',
        ]);
    }

    private function createOrder(User $learner, Course $course): Order
    {
        $order = Order::create([
            'user_id' => $learner->id,
            'order_number' => 'ORD-TEST-'.fake()->unique()->numberBetween(1, 99999),
            'status' => OrderStatus::Pending,
            'total_amount' => $course->price,
            'currency' => 'MMK',
        ]);

        $order->items()->create([
            'course_id' => $course->id,
            'title_en' => $course->title_en,
            'title_mm' => $course->title_mm,
            'price' => $course->price,
            'quantity' => 1,
        ]);

        return $order;
    }

    /**
     * Switch the authenticated user mid-test. The sanctum guard caches the
     * resolved user, so guards must be forgotten before re-authenticating.
     */
    private function asUser(User $user)
    {
        $this->app['auth']->forgetGuards();

        return $this->actingAs($user, 'web');
    }

    private function submitPayment(User $learner, Order $order, array $overrides = []): Payment
    {
        Storage::fake('local');

        return Payment::create(array_merge([
            'order_id' => $order->id,
            'user_id' => $learner->id,
            'method' => 'bank_transfer',
            'status' => PaymentStatus::Pending,
            'amount' => $order->total_amount,
            'currency' => 'MMK',
            'submitted_at' => now(),
        ], $overrides));
    }

    // ---------- Order creation ----------

    public function test_learner_can_create_order_for_paid_course(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse(75000);

        $response = $this->asUser($learner, 'web')->postJson('/api/v1/learner/orders', [
            'course_id' => $course->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.total_amount', 75000)
            ->assertJsonPath('data.currency', 'MMK');

        $order = Order::firstOrFail();
        $this->assertSame($course->price, $order->items->first()->price);
        $this->assertSame($course->title_en, $order->items->first()->title_en);
    }

    public function test_cannot_order_free_course_or_duplicate(): void
    {
        $learner = $this->learner();
        $free = Course::create([
            'title_en' => 'Free', 'slug' => 'free-'.fake()->unique()->numberBetween(1, 99999),
            'status' => CourseStatus::Published, 'price' => 0, 'currency' => 'MMK', 'level' => 'beginner',
        ]);
        $paid = $this->paidCourse();

        $this->asUser($learner, 'web')->postJson('/api/v1/learner/orders', ['course_id' => $free->id])
            ->assertUnprocessable();

        // First order ok, second pending order for same course rejected.
        $this->asUser($learner, 'web')->postJson('/api/v1/learner/orders', ['course_id' => $paid->id])
            ->assertCreated();
        $this->asUser($learner, 'web')->postJson('/api/v1/learner/orders', ['course_id' => $paid->id])
            ->assertUnprocessable();

        // Already enrolled → rejected.
        $enrolled = $this->learner();
        Enrollment::create([
            'user_id' => $enrolled->id, 'course_id' => $paid->id,
            'status' => EnrollmentStatus::Active, 'enrolled_at' => now(),
        ]);
        $this->asUser($enrolled, 'web')->postJson('/api/v1/learner/orders', ['course_id' => $paid->id])
            ->assertUnprocessable();
    }

    public function test_learner_cannot_view_other_users_order(): void
    {
        $owner = $this->learner();
        $other = $this->learner();
        $course = $this->paidCourse();
        $order = $this->createOrder($owner, $course);

        $this->asUser($other, 'web')->getJson("/api/v1/learner/orders/{$order->id}")->assertForbidden();
        $this->asUser($owner, 'web')->getJson("/api/v1/learner/orders/{$order->id}")->assertOk();
    }

    // ---------- Payment submission ----------

    public function test_submit_payment_verifies_amount_and_stores_proof_privately(): void
    {
        Storage::fake('local');
        $learner = $this->learner();
        $course = $this->paidCourse(30000);
        $order = $this->createOrder($learner, $course);

        // Wrong amount rejected.
        $this->asUser($learner, 'web')->postJson("/api/v1/learner/orders/{$order->id}/payments", [
            'method' => 'bank_transfer',
            'amount' => 1,
            'proof' => UploadedFile::fake()->image('proof.jpg'),
        ])->assertUnprocessable()->assertJsonValidationErrors('amount');

        // Correct amount accepted.
        $response = $this->asUser($learner, 'web')->postJson("/api/v1/learner/orders/{$order->id}/payments", [
            'method' => 'mobile_wallet',
            'amount' => 30000,
            'currency' => 'MMK',
            'transaction_reference' => 'KBZ-12345',
            'proof' => UploadedFile::fake()->image('proof.jpg'),
        ]);

        $response->assertCreated()->assertJsonPath('data.status', 'pending');

        $payment = Payment::firstOrFail();
        $proof = $payment->proofs->first();
        $this->assertStringStartsWith('payment-proofs/', $proof->file_path);
        Storage::disk('local')->assertExists($proof->file_path);

        // Second pending payment blocked.
        $this->asUser($learner, 'web')->postJson("/api/v1/learner/orders/{$order->id}/payments", [
            'method' => 'bank_transfer',
            'amount' => 30000,
            'proof' => UploadedFile::fake()->image('proof2.jpg'),
        ])->assertUnprocessable();
    }

    public function test_cannot_submit_payment_for_paid_order_or_other_user(): void
    {
        Storage::fake('local');
        $learner = $this->learner();
        $other = $this->learner();
        $course = $this->paidCourse();
        $order = $this->createOrder($learner, $course);

        // Other user's order → ownership check.
        $this->asUser($other, 'web')->postJson("/api/v1/learner/orders/{$order->id}/payments", [
            'method' => 'bank_transfer',
            'amount' => $course->price,
            'proof' => UploadedFile::fake()->image('p.jpg'),
        ])->assertUnprocessable();

        // Paid order → rejected.
        $order->update(['status' => OrderStatus::Paid]);
        $this->asUser($learner, 'web')->postJson("/api/v1/learner/orders/{$order->id}/payments", [
            'method' => 'bank_transfer',
            'amount' => $course->price,
            'proof' => UploadedFile::fake()->image('p.jpg'),
        ])->assertUnprocessable();
    }

    // ---------- Admin review ----------

    public function test_admin_approve_creates_enrollment_and_is_idempotent(): void
    {
        $admin = $this->admin();
        $learner = $this->learner();
        $course = $this->paidCourse(40000);
        $order = $this->createOrder($learner, $course);
        $payment = $this->submitPayment($learner, $order);

        $this->asUser($admin, 'web')
            ->postJson("/api/v1/admin/payments/{$payment->id}/approve")
            ->assertOk()->assertJsonPath('data.status', 'approved');

        $this->assertSame(OrderStatus::Paid, $order->fresh()->status);
        $this->assertDatabaseHas('enrollments', [
            'user_id' => $learner->id,
            'course_id' => $course->id,
            'status' => EnrollmentStatus::Active->value,
        ]);

        // Second approve is a no-op — still one enrollment.
        $this->asUser($admin, 'web')
            ->postJson("/api/v1/admin/payments/{$payment->id}/approve")
            ->assertOk();
        $this->assertSame(1, Enrollment::where('user_id', $learner->id)->where('course_id', $course->id)->count());
    }

    public function test_admin_reject_allows_new_payment_attempt(): void
    {
        Storage::fake('local');
        $admin = $this->admin();
        $learner = $this->learner();
        $course = $this->paidCourse();
        $order = $this->createOrder($learner, $course);
        $payment = $this->submitPayment($learner, $order);

        $this->asUser($admin, 'web')
            ->postJson("/api/v1/admin/payments/{$payment->id}/reject", ['rejection_reason' => 'Blurred proof'])
            ->assertOk()->assertJsonPath('data.status', 'rejected');

        $this->assertSame(OrderStatus::Pending, $order->fresh()->status);
        $this->assertNull(Enrollment::where('user_id', $learner->id)->first());

        // Learner can submit a new attempt after rejection.
        $this->asUser($learner, 'web')->postJson("/api/v1/learner/orders/{$order->id}/payments", [
            'method' => 'bank_transfer',
            'amount' => $course->price,
            'proof' => UploadedFile::fake()->image('new-proof.jpg'),
        ])->assertCreated();

        // Approved payment cannot be rejected.
        $newPayment = Payment::where('status', PaymentStatus::Pending)->latest('id')->firstOrFail();
        $this->asUser($admin, 'web')
            ->postJson("/api/v1/admin/payments/{$newPayment->id}/approve")->assertOk();
        $this->asUser($admin, 'web')
            ->postJson("/api/v1/admin/payments/{$newPayment->id}/reject", ['rejection_reason' => 'x'])
            ->assertUnprocessable();
    }

    public function test_admin_cannot_approve_mismatched_amount(): void
    {
        $admin = $this->admin();
        $learner = $this->learner();
        $course = $this->paidCourse(20000);
        $order = $this->createOrder($learner, $course);

        // Simulate a tampered/legacy payment row with wrong amount.
        $payment = $this->submitPayment($learner, $order, ['amount' => 1000]);

        $this->asUser($admin, 'web')
            ->postJson("/api/v1/admin/payments/{$payment->id}/approve")
            ->assertUnprocessable();

        $this->assertSame(PaymentStatus::Pending, $payment->fresh()->status);
        $this->assertSame(OrderStatus::Pending, $order->fresh()->status);
    }

    public function test_payment_endpoints_forbidden_for_wrong_roles(): void
    {
        $learner = $this->learner();
        $course = $this->paidCourse();
        $order = $this->createOrder($learner, $course);
        $payment = $this->submitPayment($learner, $order);

        // Learner cannot approve/reject or list admin payments.
        $this->asUser($learner, 'web')->getJson('/api/v1/admin/payments')->assertForbidden();
        $this->asUser($learner, 'web')->postJson("/api/v1/admin/payments/{$payment->id}/approve")->assertForbidden();

        // Admin cannot use learner order routes.
        $admin = $this->admin();
        $this->asUser($admin, 'web')->getJson('/api/v1/learner/orders')->assertForbidden();
        $this->asUser($admin, 'web')->postJson('/api/v1/learner/orders', ['course_id' => $course->id])->assertForbidden();
    }
}
