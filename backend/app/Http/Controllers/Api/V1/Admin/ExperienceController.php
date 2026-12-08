<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\ExperienceRequest;
use App\Http\Resources\Api\V1\Admin\ExperienceResource;
use App\Models\Experience;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExperienceController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $experiences = Experience::query()
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('company', 'like', '%'.$request->string('search').'%');
            }))
            ->orderBy('sort_order')
            ->orderByDesc('start_date')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(ExperienceResource::class, $experiences);
    }

    public function store(ExperienceRequest $request): JsonResponse
    {
        $experience = Experience::create($request->validated());

        return $this->success(new ExperienceResource($experience), 'Experience created.', 201);
    }

    public function show(Experience $experience): JsonResponse
    {
        return $this->success(new ExperienceResource($experience));
    }

    public function update(ExperienceRequest $request, Experience $experience): JsonResponse
    {
        $experience->update($request->validated());

        return $this->success(new ExperienceResource($experience->fresh()), 'Experience updated.');
    }

    public function destroy(Experience $experience): JsonResponse
    {
        $experience->delete();

        return $this->success(message: 'Experience deleted.');
    }
}
