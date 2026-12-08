<?php

namespace App\Http\Controllers\Api\V1\Learner;

use App\Enums\CourseStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\PublishStatus;
use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Learner\LessonProgressRequest;
use App\Http\Resources\Api\V1\Learner\LearningResource;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Services\EnrollmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LearningController extends ApiController
{
    public function __construct(private readonly EnrollmentService $enrollmentService) {}

    /**
     * Course learning page: full curriculum with per-lesson access flags and
     * the learner's completion state. Preview lessons are accessible without
     * enrollment; everything else requires an active enrollment.
     */
    public function show(Request $request, Course $course): JsonResponse
    {
        abort_unless($course->status === CourseStatus::Published, 404);

        $course->load([
            'sections' => fn ($q) => $q->orderBy('sort_order')->orderBy('id'),
            'sections.lessons' => fn ($q) => $q->where('status', PublishStatus::Published)
                ->orderBy('sort_order')->orderBy('id')
                ->with('resources'),
        ]);

        $user = $request->user();
        $enrollment = Enrollment::where('user_id', $user->id)
            ->where('course_id', $course->id)
            ->where('status', EnrollmentStatus::Active)
            ->with('lessonProgress')
            ->first();

        $progress = $enrollment
            ? $enrollment->lessonProgress->where('is_completed', true)
                ->mapWithKeys(fn ($p) => [$p->lesson_id => true])->all()
            : [];

        $resource = new LearningResource($course);
        $resource->additional([
            'enrolled' => (bool) $enrollment,
            'progress' => $progress,
        ]);

        return $this->success($resource);
    }

    public function updateProgress(LessonProgressRequest $request, Lesson $lesson): JsonResponse
    {
        $this->enrollmentService->setLessonProgress(
            $request->user(),
            $lesson,
            $request->boolean('completed')
        );

        return $this->success(message: 'Progress updated.');
    }
}
