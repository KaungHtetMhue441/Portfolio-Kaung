<?php

namespace App\Models\Concerns;

trait HasBilingualFields
{
    /**
     * Resolve a `{$field}_en` / `{$field}_mm` pair for the given locale,
     * falling back to English (then Myanmar) when a translation is missing.
     */
    public function localized(string $field, string $locale = 'en'): ?string
    {
        $english = $this->getAttribute($field.'_en');
        $myanmar = $this->getAttribute($field.'_mm');

        if ($locale === 'my' && $myanmar) {
            return $myanmar;
        }

        return $english ?? $myanmar;
    }
}
