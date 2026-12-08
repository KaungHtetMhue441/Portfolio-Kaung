<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\PostRequest;
use App\Http\Resources\Api\V1\Admin\PostResource;
use App\Models\Post;
use App\Services\PostService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PostController extends ApiController
{
    public function __construct(private readonly PostService $postService) {}

    public function index(Request $request): JsonResponse
    {
        $posts = Post::query()
            ->with(['category', 'tags', 'author'])
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('title_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->integer('category_id')))
            ->when($request->filled('tag_id'), fn ($q) => $q->whereHas('tags', fn ($t) => $t->where('tags.id', $request->integer('tag_id'))))
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 12));

        return $this->paginated(PostResource::class, $posts);
    }

    public function store(PostRequest $request): JsonResponse
    {
        $post = $this->postService->create($request->validated(), $request->user()->id);

        return $this->success(new PostResource($post), 'Post created.', 201);
    }

    public function show(Post $post): JsonResponse
    {
        return $this->success(new PostResource($post->load(['category', 'tags', 'author'])));
    }

    public function update(PostRequest $request, Post $post): JsonResponse
    {
        $post = $this->postService->update($post, $request->validated());

        return $this->success(new PostResource($post), 'Post updated.');
    }

    public function destroy(Post $post): JsonResponse
    {
        $post->delete();

        return $this->success(message: 'Post deleted.');
    }
}
