<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->localized('title', $locale),
            'summary' => $this->localized('summary', $locale),
            'description' => $this->when(
                $request->routeIs('public.projects.show') || $request->boolean('full'),
                fn () => $this->localized('description', $locale)
            ),
            'cover_url' => MediaUrl::url($this->cover_image),
            'live_url' => $this->live_url,
            'repo_url' => $this->repo_url,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'is_featured' => $this->is_featured,
            'technologies' => $this->whenLoaded('technologies', fn () => $this->technologies->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
            ])->values()),
            'skills' => $this->whenLoaded('skills', fn () => $this->skills->map(fn ($s) => [
                'id' => $s->id,
                'name' => $this->localized('name', $locale),
            ])->values()),
            'media' => $this->whenLoaded('media', fn () => $this->media->map(fn ($m) => [
                'id' => $m->id,
                'url' => MediaUrl::url($m->path, $m->disk),
                'type' => $m->pivot->type,
            ])->values()),
        ];
    }
}
