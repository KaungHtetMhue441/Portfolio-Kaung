<?php

namespace App\Http\Resources\Api\V1\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name_en' => $this->name_en,
            'name_mm' => $this->name_mm,
            'icon' => $this->icon,
            'level' => $this->level,
            'sort_order' => $this->sort_order,
            'is_featured' => $this->is_featured,
            'created_at' => $this->created_at,
        ];
    }
}
