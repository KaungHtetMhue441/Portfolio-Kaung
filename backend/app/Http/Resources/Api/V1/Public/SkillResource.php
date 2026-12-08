<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SkillResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);

        return [
            'id' => $this->id,
            'name' => $this->localized('name', $locale),
            'icon' => $this->icon,
            'level' => $this->level,
            'is_featured' => $this->is_featured,
        ];
    }
}
