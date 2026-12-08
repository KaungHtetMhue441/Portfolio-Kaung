<?php

namespace App\Http\Resources\Api\V1\Admin;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title_en' => $this->title_en,
            'title_mm' => $this->title_mm,
            'slug' => $this->slug,
            'category_id' => $this->category_id,
            'category' => new BlogCategoryResource($this->whenLoaded('category')),
            'tags' => TagResource::collection($this->whenLoaded('tags')),
            'excerpt_en' => $this->excerpt_en,
            'excerpt_mm' => $this->excerpt_mm,
            'content_en' => $this->content_en,
            'content_mm' => $this->content_mm,
            'cover_image' => $this->cover_image,
            'cover_url' => MediaUrl::url($this->cover_image),
            'seo_title_en' => $this->seo_title_en,
            'seo_title_mm' => $this->seo_title_mm,
            'seo_description_en' => $this->seo_description_en,
            'seo_description_mm' => $this->seo_description_mm,
            'status' => $this->status->value,
            'published_at' => $this->published_at,
            'views' => $this->views,
            'author' => $this->whenLoaded('author', fn () => ['id' => $this->author->id, 'name' => $this->author->name]),
            'created_at' => $this->created_at,
        ];
    }
}
