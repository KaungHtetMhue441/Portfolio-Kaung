<?php

namespace App\Models;

use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'headline_en', 'headline_mm', 'bio_en', 'bio_mm', 'phone', 'location_en', 'location_mm', 'website_url', 'avatar_path'])]
class Profile extends Model
{
    use HasBilingualFields;

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
