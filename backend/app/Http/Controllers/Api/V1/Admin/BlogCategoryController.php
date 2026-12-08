<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\BlogCategoryRequest;
use App\Http\Resources\Api\V1\Admin\BlogCategoryResource;
use App\Models\BlogCategory;
use App\Services\SlugService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogCategoryController extends ApiController
{
    public function __construct(private readonly SlugService $slugService) {}

    public function index(Request $request): JsonResponse
    {
        $categories = BlogCategory::query()
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('name_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('name_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(BlogCategoryResource::class, $categories);
    }

    public function store(BlogCategoryRequest $request): JsonResponse
    {
        $category = new BlogCategory($request->validated());
        $category->slug = $this->slugService->unique(BlogCategory::class, $request->validated('name_en'));
        $category->save();

        return $this->success(new BlogCategoryResource($category), 'Category created.', 201);
    }

    public function show(BlogCategory $blogCategory): JsonResponse
    {
        return $this->success(new BlogCategoryResource($blogCategory));
    }

    public function update(BlogCategoryRequest $request, BlogCategory $blogCategory): JsonResponse
    {
        if ($request->filled('name_en') && $request->validated('name_en') !== $blogCategory->name_en) {
            $blogCategory->slug = $this->slugService->unique(BlogCategory::class, $request->validated('name_en'), $blogCategory->id);
        }

        $blogCategory->update($request->validated());

        return $this->success(new BlogCategoryResource($blogCategory->fresh()), 'Category updated.');
    }

    public function destroy(BlogCategory $blogCategory): JsonResponse
    {
        $blogCategory->delete();

        return $this->success(message: 'Category deleted.');
    }
}
