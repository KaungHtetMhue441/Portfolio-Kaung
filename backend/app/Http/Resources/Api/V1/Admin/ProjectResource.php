<?php

namespace App\Http\Resources\Api\V1\Admin;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProjectResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title_en' => $this->title_en,
            'title_mm' => $this->title_mm,
            'slug' => $this->slug,
            'summary_en' => $this->summary_en,
            'summary_mm' => $this->summary_mm,
            'description_en' => $this->description_en,
            'description_mm' => $this->description_mm,
            'cover_image' => $this->cover_image,
            'cover_url' => MediaUrl::url($this->cover_image),
            'live_url' => $this->live_url,
            'repo_url' => $this->repo_url,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'is_featured' => $this->is_featured,
            'status' => $this->status->value,
            'sort_order' => $this->sort_order,
            'technologies' => TechnologyResource::collection($this->whenLoaded('technologies')),
            'skills' => SkillResource::collection($this->whenLoaded('skills')),
            'media' => $this->whenLoaded('media', fn () => $this->media->map(fn ($m) => [
                'id' => $m->id,
                'url' => MediaUrl::url($m->path, $m->disk),
                'type' => $m->pivot->type,
                'sort_order' => $m->pivot->sort_order,
            ])->values()),
            'created_at' => $this->created_at,
        ];
    }
}
