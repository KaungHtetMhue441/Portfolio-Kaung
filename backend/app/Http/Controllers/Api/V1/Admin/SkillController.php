<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\SkillRequest;
use App\Http\Resources\Api\V1\Admin\SkillResource;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SkillController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $skills = Skill::query()
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true))
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('name_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('name_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->orderBy('sort_order')
            ->orderBy('id')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(SkillResource::class, $skills);
    }

    public function store(SkillRequest $request): JsonResponse
    {
        $skill = Skill::create($request->validated());

        return $this->success(new SkillResource($skill), 'Skill created.', 201);
    }

    public function show(Skill $skill): JsonResponse
    {
        return $this->success(new SkillResource($skill));
    }

    public function update(SkillRequest $request, Skill $skill): JsonResponse
    {
        $skill->update($request->validated());

        return $this->success(new SkillResource($skill->fresh()), 'Skill updated.');
    }

    public function destroy(Skill $skill): JsonResponse
    {
        $skill->delete();

        return $this->success(message: 'Skill deleted.');
    }
}
