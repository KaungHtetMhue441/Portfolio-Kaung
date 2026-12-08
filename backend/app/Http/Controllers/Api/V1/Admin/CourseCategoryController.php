<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\CourseCategoryRequest;
use App\Http\Resources\Api\V1\Admin\CourseCategoryResource;
use App\Models\CourseCategory;
use App\Services\SlugService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CourseCategoryController extends ApiController
{
    public function __construct(private readonly SlugService $slugService) {}

    public function index(Request $request): JsonResponse
    {
        $categories = CourseCategory::query()
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('name_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('name_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(CourseCategoryResource::class, $categories);
    }

    public function store(CourseCategoryRequest $request): JsonResponse
    {
        $category = new CourseCategory($request->validated());
        $category->slug = $this->slugService->unique(CourseCategory::class, $request->validated('name_en'));
        $category->save();

        return $this->success(new CourseCategoryResource($category), 'Course category created.', 201);
    }

    public function show(CourseCategory $courseCategory): JsonResponse
    {
        return $this->success(new CourseCategoryResource($courseCategory));
    }

    public function update(CourseCategoryRequest $request, CourseCategory $courseCategory): JsonResponse
    {
        if ($request->filled('name_en') && $request->validated('name_en') !== $courseCategory->name_en) {
            $courseCategory->slug = $this->slugService->unique(CourseCategory::class, $request->validated('name_en'), $courseCategory->id);
        }

        $courseCategory->update($request->validated());

        return $this->success(new CourseCategoryResource($courseCategory->fresh()), 'Course category updated.');
    }

    public function destroy(CourseCategory $courseCategory): JsonResponse
    {
        $courseCategory->delete();

        return $this->success(message: 'Course category deleted.');
    }
}
