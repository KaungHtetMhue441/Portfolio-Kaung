<?php

namespace App\Http\Controllers\Api\V1\Learner;

use App\Enums\EnrollmentStatus;
use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Learner\EnrollRequest;
use App\Http\Resources\Api\V1\Learner\EnrollmentResource;
use App\Models\Enrollment;
use App\Services\EnrollmentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EnrollmentController extends ApiController
{
    public function __construct(private readonly EnrollmentService $enrollmentService) {}

    public function index(Request $request): JsonResponse
    {
        $enrollments = Enrollment::query()
            ->where('user_id', $request->user()->id)
            ->where('status', EnrollmentStatus::Active)
            ->with(['course', 'lessonProgress'])
            ->orderByDesc('enrolled_at')
            ->paginate($request->integer('per_page', 12));

        return $this->paginated(EnrollmentResource::class, $enrollments);
    }

    public function store(EnrollRequest $request): JsonResponse
    {
        $enrollment = $this->enrollmentService->enrollFree(
            $request->user(),
            $request->integer('course_id')
        );

        return $this->success(
            new EnrollmentResource($enrollment->load('lessonProgress')),
            'Enrolled successfully.',
            201
        );
    }
}
