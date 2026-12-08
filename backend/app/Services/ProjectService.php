<?php

namespace App\Services;

use App\Models\Project;
use Illuminate\Support\Facades\DB;

class ProjectService
{
    public function __construct(private readonly SlugService $slugService) {}

    public function create(array $data): Project
    {
        return DB::transaction(function () use ($data) {
            $project = new Project;
            $project->fill(collect($data)->except(['technology_ids', 'skill_ids', 'media'])->all());
            $project->slug = $this->slugService->unique(Project::class, $data['title_en']);
            $project->save();

            $this->syncRelations($project, $data);

            return $project->fresh(['technologies', 'skills', 'media']);
        });
    }

    public function update(Project $project, array $data): Project
    {
        return DB::transaction(function () use ($project, $data) {
            if (isset($data['title_en']) && $data['title_en'] !== $project->title_en) {
                $project->slug = $this->slugService->unique(Project::class, $data['title_en'], $project->id);
            }

            $project->fill(collect($data)->except(['technology_ids', 'skill_ids', 'media'])->all());
            $project->save();

            $this->syncRelations($project, $data);

            return $project->fresh(['technologies', 'skills', 'media']);
        });
    }

    private function syncRelations(Project $project, array $data): void
    {
        if (array_key_exists('technology_ids', $data)) {
            $project->technologies()->sync($data['technology_ids'] ?? []);
        }

        if (array_key_exists('skill_ids', $data)) {
            $project->skills()->sync($data['skill_ids'] ?? []);
        }

        if (array_key_exists('media', $data)) {
            $sync = collect($data['media'] ?? [])->mapWithKeys(fn ($item, $index) => [
                $item['media_id'] => [
                    'type' => $item['type'] ?? 'image',
                    'sort_order' => $item['sort_order'] ?? $index,
                ],
            ])->all();

            $project->media()->sync($sync);
        }
    }
}
