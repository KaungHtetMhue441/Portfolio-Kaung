<?php

namespace App\Http\Resources\Api\V1\Learner;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LearningResource extends JsonResource
{
    use ResolvesRequestLocale;

    /**
     * @param  array{enrolled: bool, progress: array<int, bool>}  $extra
     */
    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);
        $enrolled = $this->additional['enrolled'] ?? false;
        $progress = $this->additional['progress'] ?? [];

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->localized('title', $locale),
            'description' => $this->localized('description', $locale),
            'thumbnail_url' => MediaUrl::url($this->thumbnail),
            'level' => $this->level->value,
            'is_enrolled' => $enrolled,
            'sections' => $this->sections->map(fn ($section) => [
                'id' => $section->id,
                'title' => $section->localized('title', $locale),
                'lessons' => $section->lessons->map(fn ($lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->localized('title', $locale),
                    'duration_minutes' => $lesson->duration_minutes,
                    'is_preview' => $lesson->is_preview,
                    'has_access' => $enrolled || $lesson->is_preview,
                    'video_url' => ($enrolled || $lesson->is_preview) ? $lesson->video_url : null,
                    'is_completed' => $progress[$lesson->id] ?? false,
                    'resources' => $lesson->relationLoaded('resources')
                        ? $lesson->resources->map(fn ($r) => [
                            'id' => $r->id,
                            'title' => $r->title,
                            'type' => $r->type->value,
                            'has_file' => (bool) $r->file_path,
                            'external_url' => $r->external_url,
                        ])->values()
                        : [],
                ])->values(),
            ])->values(),
        ];
    }
}
