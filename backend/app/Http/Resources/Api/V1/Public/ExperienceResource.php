<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ExperienceResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);

        return [
            'id' => $this->id,
            'title' => $this->localized('title', $locale),
            'company' => $this->company,
            'company_url' => $this->company_url,
            'location' => $this->localized('location', $locale),
            'employment_type' => $this->employment_type,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'is_current' => $this->is_current,
            'description' => $this->localized('description', $locale),
        ];
    }
}
