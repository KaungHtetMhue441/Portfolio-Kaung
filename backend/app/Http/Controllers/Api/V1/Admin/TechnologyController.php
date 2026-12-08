<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\TechnologyRequest;
use App\Http\Resources\Api\V1\Admin\TechnologyResource;
use App\Models\Technology;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TechnologyController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $technologies = Technology::query()
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', '%'.$request->string('search').'%'))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(TechnologyResource::class, $technologies);
    }

    public function store(TechnologyRequest $request): JsonResponse
    {
        $technology = Technology::create($request->validated());

        return $this->success(new TechnologyResource($technology), 'Technology created.', 201);
    }

    public function show(Technology $technology): JsonResponse
    {
        return $this->success(new TechnologyResource($technology));
    }

    public function update(TechnologyRequest $request, Technology $technology): JsonResponse
    {
        $technology->update($request->validated());

        return $this->success(new TechnologyResource($technology->fresh()), 'Technology updated.');
    }

    public function destroy(Technology $technology): JsonResponse
    {
        $technology->delete();

        return $this->success(message: 'Technology deleted.');
    }
}
