<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\EducationRequest;
use App\Http\Resources\Api\V1\Admin\EducationResource;
use App\Models\Education;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EducationController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $educations = Education::query()
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('degree_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('institution', 'like', '%'.$request->string('search').'%');
            }))
            ->orderBy('sort_order')
            ->orderByDesc('end_year')
            ->paginate($request->integer('per_page', 15));

        return $this->paginated(EducationResource::class, $educations);
    }

    public function store(EducationRequest $request): JsonResponse
    {
        $education = Education::create($request->validated());

        return $this->success(new EducationResource($education), 'Education created.', 201);
    }

    public function show(Education $education): JsonResponse
    {
        return $this->success(new EducationResource($education));
    }

    public function update(EducationRequest $request, Education $education): JsonResponse
    {
        $education->update($request->validated());

        return $this->success(new EducationResource($education->fresh()), 'Education updated.');
    }

    public function destroy(Education $education): JsonResponse
    {
        $education->delete();

        return $this->success(message: 'Education deleted.');
    }
}
