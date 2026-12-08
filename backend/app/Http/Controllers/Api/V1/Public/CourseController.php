<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\PublishStatus;
use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\Api\V1\Public\CourseCategoryResource;
use App\Http\Resources\Api\V1\Public\CourseResource;
use App\Models\Course;
use App\Models\CourseCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $courses = Course::query()
            ->with('category')
            ->published()
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('title_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->when($request->filled('category'), fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $request->string('category'))))
            ->when($request->filled('level'), fn ($q) => $q->where('level', $request->string('level')))
            ->when($request->has('free'), fn ($q) => $request->boolean('free') ? $q->where('price', 0) : $q->where('price', '>', 0))
            ->when($request->has('featured'), fn ($q) => $q->where('is_featured', $request->boolean('featured')))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 12));

        return $this->paginated(CourseResource::class, $courses);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $course = Course::query()
            ->with([
                'category',
                'sections' => fn ($q) => $q->orderBy('sort_order')->orderBy('id'),
                'sections.lessons' => fn ($q) => $q->where('status', PublishStatus::Published)->orderBy('sort_order')->orderBy('id'),
            ])
            ->published()
            ->where('slug', $slug)
            ->firstOrFail();

        return $this->success(new CourseResource($course));
    }

    public function categories(): JsonResponse
    {
        $categories = CourseCategory::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        return $this->success(CourseCategoryResource::collection($categories));
    }
}
