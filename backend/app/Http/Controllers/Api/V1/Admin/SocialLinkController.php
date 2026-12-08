<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\SocialLinkRequest;
use App\Http\Resources\Api\V1\Admin\SocialLinkResource;
use App\Models\SocialLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SocialLinkController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $links = SocialLink::query()
            ->when($request->filled('platform'), fn ($q) => $q->where('platform', $request->string('platform')))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 50));

        return $this->paginated(SocialLinkResource::class, $links);
    }

    public function store(SocialLinkRequest $request): JsonResponse
    {
        $link = SocialLink::create($request->validated());

        return $this->success(new SocialLinkResource($link), 'Social link created.', 201);
    }

    public function show(SocialLink $socialLink): JsonResponse
    {
        return $this->success(new SocialLinkResource($socialLink));
    }

    public function update(SocialLinkRequest $request, SocialLink $socialLink): JsonResponse
    {
        $socialLink->update($request->validated());

        return $this->success(new SocialLinkResource($socialLink->fresh()), 'Social link updated.');
    }

    public function destroy(SocialLink $socialLink): JsonResponse
    {
        $socialLink->delete();

        return $this->success(message: 'Social link deleted.');
    }
}
