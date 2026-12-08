<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Api\V1\ApiController;
use App\Http\Requests\Api\V1\Admin\ProjectRequest;
use App\Http\Resources\Api\V1\Admin\ProjectResource;
use App\Models\Project;
use App\Services\ProjectService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProjectController extends ApiController
{
    public function __construct(private readonly ProjectService $projectService) {}

    public function index(Request $request): JsonResponse
    {
        $projects = Project::query()
            ->with(['technologies', 'skills'])
            ->when($request->filled('search'), fn ($q) => $q->where(function ($inner) use ($request) {
                $inner->where('title_en', 'like', '%'.$request->string('search').'%')
                    ->orWhere('title_mm', 'like', '%'.$request->string('search').'%');
            }))
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->string('status')))
            ->when($request->has('featured'), fn ($q) => $q->where('is_featured', $request->boolean('featured')))
            ->orderBy('sort_order')
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 12));

        return $this->paginated(ProjectResource::class, $projects);
    }

    public function store(ProjectRequest $request): JsonResponse
    {
        $project = $this->projectService->create($request->validated());

        return $this->success(new ProjectResource($project), 'Project created.', 201);
    }

    public function show(Project $project): JsonResponse
    {
        return $this->success(new ProjectResource($project->load(['technologies', 'skills', 'media'])));
    }

    public function update(ProjectRequest $request, Project $project): JsonResponse
    {
        $project = $this->projectService->update($project, $request->validated());

        return $this->success(new ProjectResource($project), 'Project updated.');
    }

    public function destroy(Project $project): JsonResponse
    {
        $project->delete();

        return $this->success(message: 'Project deleted.');
    }
}
