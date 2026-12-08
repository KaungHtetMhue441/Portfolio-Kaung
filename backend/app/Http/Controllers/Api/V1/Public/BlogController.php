<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\Api\V1\Public\BlogCategoryResource;
use App\Http\Resources\Api\V1\Public\PostResource;
use App\Http\Resources\Api\V1\Public\TagResource;
use App\Models\BlogCategory;
use App\Models\Post;
use App\Models\Tag;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $posts = Post::query()
            ->with(['category', 'tags'])
            ->published()
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('title_mm', 'like', '%'.$request->string('search').'%')
                    ->orWhere('excerpt_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('excerpt_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->when($request->filled('category'), fn ($q) => $q->whereHas('category', fn ($c) => $c->where('slug', $request->string('category'))))
            ->when($request->filled('tag'), fn ($q) => $q->whereHas('tags', fn ($t) => $t->where('slug', $request->string('tag'))))
            ->orderByDesc('published_at')
            ->paginate($request->integer('per_page', 9));

        return $this->paginated(PostResource::class, $posts);
    }

    public function show(string $slug): JsonResponse
    {
        $post = Post::query()
            ->with(['category', 'tags'])
            ->published()
            ->where('slug', $slug)
            ->firstOrFail();

        $post->increment('views');

        return $this->success(new PostResource($post));
    }

    public function categories(): JsonResponse
    {
        $categories = BlogCategory::orderBy('sort_order')->orderBy('id')->get();

        return $this->success(BlogCategoryResource::collection($categories));
    }

    public function tags(): JsonResponse
    {
        $tags = Tag::orderBy('name')->get();

        return $this->success(TagResource::collection($tags));
    }
}
