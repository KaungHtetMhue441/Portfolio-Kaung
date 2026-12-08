<?php

namespace App\Http\Resources\Api\V1\Public;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProfileResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);

        return [
            'id' => $this->id,
            'name' => $this->user?->name,
            'headline' => $this->localized('headline', $locale),
            'bio' => $this->localized('bio', $locale),
            'phone' => $this->phone,
            'location' => $this->localized('location', $locale),
            'website_url' => $this->website_url,
            'avatar_url' => MediaUrl::url($this->avatar_path),
        ];
    }
}
