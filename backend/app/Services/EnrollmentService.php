<?php

namespace App\Services;

use App\Enums\EnrollmentStatus;
use App\Enums\PaymentStatus;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\LessonResource;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EnrollmentService
{
    /**
     * Enroll a learner in a free course. Paid courses must go through the
     * order/payment flow.
     */
    public function enrollFree(User $user, int $courseId): Enrollment
    {
        $course = Course::published()->findOrFail($courseId);

        if (! $course->isFree()) {
            throw ValidationException::withMessages([
                'course_id' => 'This is a paid course. Please place an order to enroll.',
            ]);
        }

        $existing = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->first();

        if ($existing) {
            if ($existing->status === EnrollmentStatus::Active) {
                throw ValidationException::withMessages([
                    'course_id' => 'You are already enrolled in this course.',
                ]);
            }

            // Reactivate a cancelled enrollment.
            $existing->update(['status' => EnrollmentStatus::Active, 'enrolled_at' => now()]);

            return $existing->fresh('course');
        }

        return Enrollment::create([
            'user_id' => $user->id,
            'course_id' => $course->id,
            'status' => EnrollmentStatus::Active,
            'enrolled_at' => now(),
        ])->load('course');
    }

    /**
     * Whether the user may consume this lesson's content: enrolled in the
     * course, or the lesson is explicitly marked as preview.
     */
    public function canAccessLesson(User $user, Lesson $lesson): bool
    {
        if ($lesson->is_preview) {
            return true;
        }

        return $this->isEnrolled($user, $lesson);
    }

    public function isEnrolled(User $user, Lesson|int $lessonOrCourseId): bool
    {
        $courseId = $lessonOrCourseId instanceof Lesson
            ? $lessonOrCourseId->section?->course_id
            : $lessonOrCourseId;

        if (! $courseId) {
            return false;
        }

        return Enrollment::where('user_id', $user->id)
            ->where('course_id', $courseId)
            ->where('status', EnrollmentStatus::Active)
            ->exists();
    }

    /**
     * Mark a lesson complete/incomplete. Progress tracking requires an
     * active enrollment — preview lessons are viewable but not trackable.
     */
    public function setLessonProgress(User $user, Lesson $lesson, bool $completed): void
    {
        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $lesson->section->course_id)
            ->where('status', EnrollmentStatus::Active)
            ->first();

        if (! $enrollment) {
            throw ValidationException::withMessages([
                'lesson' => 'Enroll in this course to track progress.',
            ]);
        }

        DB::table('lesson_progress')->updateOrInsert(
            ['enrollment_id' => $enrollment->id, 'lesson_id' => $lesson->id],
            [
                'is_completed' => $completed,
                'completed_at' => $completed ? now() : null,
                'updated_at' => now(),
                'created_at' => now(),
            ]
        );
    }

    /**
     * Stream a lesson resource download. Requires lesson access (enrollment
     * or preview). Files live on the private disk and are never publicly
     * addressable.
     */
    public function downloadResource(User $user, LessonResource $resource): StreamedResponse
    {
        $lesson = $resource->lesson()->with('section')->firstOrFail();

        if (! $this->canAccessLesson($user, $lesson)) {
            abort(403, 'You do not have access to this resource.');
        }

        if (! $resource->file_path || ! Storage::disk('local')->exists($resource->file_path)) {
            abort(404, 'File not found.');
        }

        return Storage::disk('local')->download(
            $resource->file_path,
            $resource->original_name ?? basename($resource->file_path)
        );
    }

    /**
     * Dashboard stats for the learner.
     */
    public function dashboardStats(User $user): array
    {
        $enrollments = Enrollment::where('user_id', $user->id)
            ->where('status', EnrollmentStatus::Active)
            ->with('course')
            ->get();

        $enrollmentIds = $enrollments->pluck('id');
        $completed = LessonProgress::whereIn('enrollment_id', $enrollmentIds)
            ->where('is_completed', true)
            ->count();

        $pendingPayments = Payment::where('user_id', $user->id)
            ->where('status', PaymentStatus::Pending)
            ->count();

        return [
            'enrolled_courses' => $enrollments->count(),
            'completed_lessons' => $completed,
            'pending_payments' => $pendingPayments,
        ];
    }
}
