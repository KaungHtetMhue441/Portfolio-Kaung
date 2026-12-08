<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);
        $isDetail = $request->routeIs('public.blog.show') || $request->boolean('full');

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->localized('title', $locale),
            'excerpt' => $this->localized('excerpt', $locale),
            'content' => $this->when($isDetail, fn () => $this->localized('content', $locale)),
            'cover_url' => MediaUrl::url($this->cover_image),
            'category' => $this->whenLoaded('category', fn () => [
                'id' => $this->category->id,
                'name' => $this->category->localized('name', $locale),
                'slug' => $this->category->slug,
            ]),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->map(fn ($t) => [
                'id' => $t->id,
                'name' => $t->name,
                'slug' => $t->slug,
            ])->values()),
            'seo_title' => $this->localized('seo_title', $locale),
            'seo_description' => $this->localized('seo_description', $locale),
            'published_at' => $this->published_at,
            'views' => $this->views,
        ];
    }
}
