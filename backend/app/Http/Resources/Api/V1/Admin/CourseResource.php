<?php

namespace App\Http\Resources\Api\V1\Admin;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'category' => new CourseCategoryResource($this->whenLoaded('category')),
            'title_en' => $this->title_en,
            'title_mm' => $this->title_mm,
            'slug' => $this->slug,
            'description_en' => $this->description_en,
            'description_mm' => $this->description_mm,
            'thumbnail' => $this->thumbnail,
            'thumbnail_url' => MediaUrl::url($this->thumbnail),
            'price' => $this->price,
            'currency' => $this->currency,
            'level' => $this->level->value,
            'status' => $this->status->value,
            'is_featured' => $this->is_featured,
            'is_free' => $this->isFree(),
            'total_lessons' => $this->total_lessons,
            'total_duration_minutes' => $this->total_duration_minutes,
            'sections' => CourseSectionResource::collection($this->whenLoaded('sections')),
            'created_at' => $this->created_at,
        ];
    }
}
