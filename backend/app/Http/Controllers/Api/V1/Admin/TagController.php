<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\TagRequest;
use App\Http\Resources\Api\V1\Admin\TagResource;
use App\Models\Tag;
use App\Services\SlugService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TagController extends ApiController
{
    public function __construct(private readonly SlugService $slugService) {}

    public function index(Request $request): JsonResponse
    {
        $tags = Tag::query()
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', '%'.$request->string('search').'%'))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 50));

        return $this->paginated(TagResource::class, $tags);
    }

    public function store(TagRequest $request): JsonResponse
    {
        $tag = new Tag($request->validated());
        $tag->slug = $this->slugService->unique(Tag::class, $request->validated('name'));
        $tag->save();

        return $this->success(new TagResource($tag), 'Tag created.', 201);
    }

    public function show(Tag $tag): JsonResponse
    {
        return $this->success(new TagResource($tag));
    }

    public function update(TagRequest $request, Tag $tag): JsonResponse
    {
        if ($request->filled('name') && $request->validated('name') !== $tag->name) {
            $tag->slug = $this->slugService->unique(Tag::class, $request->validated('name'), $tag->id);
        }

        $tag->update($request->validated());

        return $this->success(new TagResource($tag->fresh()), 'Tag updated.');
    }

    public function destroy(Tag $tag): JsonResponse
    {
        $tag->delete();

        return $this->success(message: 'Tag deleted.');
    }
}
