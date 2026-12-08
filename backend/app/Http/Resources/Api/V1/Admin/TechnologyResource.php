<?php

namespace App\Http\Resources\Api\V1\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TechnologyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'category_en' => $this->category_en,
            'category_mm' => $this->category_mm,
            'icon' => $this->icon,
            'sort_order' => $this->sort_order,
            'created_at' => $this->created_at,
        ];
    }
}
