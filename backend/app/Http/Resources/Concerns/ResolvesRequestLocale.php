<?php

namespace App\Http\Resources\Concerns;

use Illuminate\Http\Request;

trait ResolvesRequestLocale
{
    protected function requestLocale(Request $request): string
    {
        $locale = $request->query('locale') ?? $request->header('Accept-Language', 'en');

        return str_starts_with(strtolower((string) $locale), 'my') ? 'my' : 'en';
    }
}
