<?php

namespace App\Http\Resources\Api\V1\Admin;

use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'name' => $this->user?->name,
            'headline_en' => $this->headline_en,
            'headline_mm' => $this->headline_mm,
            'bio_en' => $this->bio_en,
            'bio_mm' => $this->bio_mm,
            'phone' => $this->phone,
            'location_en' => $this->location_en,
            'location_mm' => $this->location_mm,
            'website_url' => $this->website_url,
            'avatar_path' => $this->avatar_path,
            'avatar_url' => MediaUrl::url($this->avatar_path),
            'updated_at' => $this->updated_at,
        ];
    }
}
