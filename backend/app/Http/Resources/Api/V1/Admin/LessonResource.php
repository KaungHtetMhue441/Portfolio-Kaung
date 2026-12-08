<?php

namespace App\Http\Resources\Api\V1\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LessonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'section_id' => $this->section_id,
            'title_en' => $this->title_en,
            'title_mm' => $this->title_mm,
            'content_en' => $this->content_en,
            'content_mm' => $this->content_mm,
            'video_url' => $this->video_url,
            'duration_minutes' => $this->duration_minutes,
            'is_preview' => $this->is_preview,
            'status' => $this->status->value,
            'sort_order' => $this->sort_order,
            'resources' => LessonMaterialResource::collection($this->whenLoaded('resources')),
            'created_at' => $this->created_at,
        ];
    }
}
