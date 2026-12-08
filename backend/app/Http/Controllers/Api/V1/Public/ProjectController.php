<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Enums\PublishStatus;
use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Resources\Api\V1\Public\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends ApiController
{
    public function index(Request $request): JsonResponse
    {
        $projects = Project::query()
            ->with(['technologies', 'skills'])
            ->where('status', PublishStatus::Published)
            ->when($request->boolean('featured'), fn ($q) => $q->where('is_featured', true))
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('title_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 12));

        return $this->paginated(ProjectResource::class, $projects);
    }

    public function show(string $slug): JsonResponse
    {
        $project = Project::query()
            ->with(['technologies', 'skills', 'media'])
            ->where('status', PublishStatus::Published)
            ->where('slug', $slug)
            ->firstOrFail();

        return $this->success(new ProjectResource($project));
    }
}
