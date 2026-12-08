<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\CourseRequest;
use App\Http\Resources\Api\V1\Admin\CourseResource;
use App\Models\Course;
use App\Services\CourseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends ApiController
{
    public function __construct(private readonly CourseService $courseService) {}

    public function index(Request $request): JsonResponse
    {
        $courses = Course::query()
            ->with('category')
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('title_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('level'), fn ($q) => $q->where('level', $request->string('level')))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->integer('category_id')))
            ->when($request->has('featured'), fn ($q) => $q->where('is_featured', $request->boolean('featured')))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 12));

        return $this->paginated(CourseResource::class, $courses);
    }

    public function store(CourseRequest $request): JsonResponse
    {
        $course = $this->courseService->create($request->validated());

        return $this->success(new CourseResource($course), 'Course created.', 201);
    }

    public function show(Course $course): JsonResponse
    {
        return $this->success(new CourseResource($course->load(['category', 'sections.lessons.resources'])));
    }

    public function update(CourseRequest $request, Course $course): JsonResponse
    {
        $course = $this->courseService->update($course, $request->validated());

        return $this->success(new CourseResource($course), 'Course updated.');
    }

    public function destroy(Course $course): JsonResponse
    {
        $course->delete();

        return $this->success(message: 'Course deleted.');
    }
}
