<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TechnologyResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $this->localized('category', $locale),
            'icon' => $this->icon,
        ];
    }
}
