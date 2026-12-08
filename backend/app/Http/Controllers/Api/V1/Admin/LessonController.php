<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\LessonRequest;
use App\Http\Resources\Api\V1\Admin\LessonResource;
use App\Models\Lesson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LessonController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $lessons = Lesson::query()
            ->with('resources')
            ->when($request->filled('section_id'), fn ($q) => $q->where('section_id', $request->integer('section_id')))
            ->when($request->filled('course_id'), fn ($q) => $q->whereHas('section', fn ($s) => $s->where('course_id', $request->integer('course_id'))))
            ->orderBy('section_id')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 50));

        return $this->paginated(LessonResource::class, $lessons);
    }

    public function store(LessonRequest $request): JsonResponse
    {
        $lesson = Lesson::create($request->validated());
        $lesson->course->recalculateStats();

        return $this->success(new LessonResource($lesson), 'Lesson created.', 201);
    }

    public function show(Lesson $lesson): JsonResponse
    {
        return $this->success(new LessonResource($lesson->load('resources')));
    }

    public function update(LessonRequest $request, Lesson $lesson): JsonResponse
    {
        $lesson->update($request->validated());
        $lesson->course->recalculateStats();

        return $this->success(new LessonResource($lesson->fresh('resources')), 'Lesson updated.');
    }

    public function destroy(Lesson $lesson): JsonResponse
    {
        $course = $lesson->course;
        $lesson->delete();
        $course->recalculateStats();

        return $this->success(message: 'Lesson deleted.');
    }
}
