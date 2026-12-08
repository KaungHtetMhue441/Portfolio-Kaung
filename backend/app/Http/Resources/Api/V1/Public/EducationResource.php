<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EducationResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);

        return [
            'id' => $this->id,
            'degree' => $this->localized('degree', $locale),
            'institution' => $this->institution,
            'institution_url' => $this->institution_url,
            'location' => $this->localized('location', $locale),
            'start_year' => $this->start_year,
            'end_year' => $this->end_year,
            'description' => $this->localized('description', $locale),
        ];
    }
}
