<?php

namespace App\Http\Resources\Api\V1\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CourseCategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name_en' => $this->name_en,
            'name_mm' => $this->name_mm,
            'slug' => $this->slug,
            'description_en' => $this->description_en,
            'description_mm' => $this->description_mm,
            'image' => $this->image,
            'sort_order' => $this->sort_order,
            'created_at' => $this->created_at,
        ];
    }
}
