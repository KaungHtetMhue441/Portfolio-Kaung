<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\CourseSectionRequest;
use App\Http\Resources\Api\V1\Admin\CourseSectionResource;
use App\Models\CourseSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseSectionController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $sections = CourseSection::query()
            ->with('lessons')
            ->when($request->filled('course_id'), fn ($q) => $q->where('course_id', $request->integer('course_id')))
            ->orderBy('course_id')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 50));

        return $this->paginated(CourseSectionResource::class, $sections);
    }

    public function store(CourseSectionRequest $request): JsonResponse
    {
        $section = CourseSection::create($request->validated());
        $section->course->recalculateStats();

        return $this->success(new CourseSectionResource($section->load('lessons')), 'Section created.', 201);
    }

    public function show(CourseSection $courseSection): JsonResponse
    {
        return $this->success(new CourseSectionResource($courseSection->load('lessons')));
    }

    public function update(CourseSectionRequest $request, CourseSection $courseSection): JsonResponse
    {
        $courseSection->update($request->validated());
        $courseSection->course->recalculateStats();

        return $this->success(new CourseSectionResource($courseSection->fresh('lessons')), 'Section updated.');
    }

    public function destroy(CourseSection $courseSection): JsonResponse
    {
        $course = $courseSection->course;
        $courseSection->delete();
        $course->recalculateStats();

        return $this->success(message: 'Section deleted.');
    }
}
