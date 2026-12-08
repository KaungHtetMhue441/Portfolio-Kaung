<?php

namespace App\Http\Resources\Api\V1\Admin;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EducationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'degree_en' => $this->degree_en,
            'degree_mm' => $this->degree_mm,
            'institution' => $this->institution,
            'institution_url' => $this->institution_url,
            'location_en' => $this->location_en,
            'location_mm' => $this->location_mm,
            'start_year' => $this->start_year,
            'end_year' => $this->end_year,
            'description_en' => $this->description_en,
            'description_mm' => $this->description_mm,
            'sort_order' => $this->sort_order,
            'created_at' => $this->created_at,
        ];
    }
}
