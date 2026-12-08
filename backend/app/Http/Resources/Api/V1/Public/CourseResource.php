<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);
        $isDetail = $request->routeIs('public.courses.show') || $request->boolean('full');

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->localized('title', $locale),
            'description' => $this->when($isDetail, fn () => $this->localized('description', $locale)),
            'thumbnail_url' => MediaUrl::url($this->thumbnail),
            'price' => $this->price,
            'currency' => $this->currency,
            'is_free' => $this->isFree(),
            'level' => $this->level->value,
            'is_featured' => $this->is_featured,
            'total_lessons' => $this->total_lessons,
            'total_duration_minutes' => $this->total_duration_minutes,
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->localized('name', $locale),
                'slug' => $this->category->slug,
            ]),
            'curriculum' => $this->when($isDetail && $this->relationLoaded('sections'), fn () => $this->sections->map(fn ($section) => [
                'id' => $section->id,
                'title' => $section->localized('title', $locale),
                'lessons' => $section->lessons->map(fn ($lesson) => [
                    'id' => $lesson->id,
                    'title' => $lesson->localized('title', $locale),
                    'duration_minutes' => $lesson->duration_minutes,
                    'is_preview' => $lesson->is_preview,
                    'video_url' => $lesson->is_preview ? $lesson->video_url : null,
                ])->values(),
            ])->values()),
        ];
    }
}
