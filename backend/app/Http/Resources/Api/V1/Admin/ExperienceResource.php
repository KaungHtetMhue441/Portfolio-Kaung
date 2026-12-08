<?php

namespace App\Http\Resources\Api\V1\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExperienceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title_en' => $this->title_en,
            'title_mm' => $this->title_mm,
            'company' => $this->company,
            'company_url' => $this->company_url,
            'location_en' => $this->location_en,
            'location_mm' => $this->location_mm,
            'employment_type' => $this->employment_type,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'is_current' => $this->is_current,
            'description_en' => $this->description_en,
            'description_mm' => $this->description_mm,
            'sort_order' => $this->sort_order,
            'created_at' => $this->created_at,
        ];
    }
}
