<?php

namespace App\Models;

use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['title_en', 'title_mm', 'company', 'company_url', 'location_en', 'location_mm', 'employment_type', 'start_date', 'end_date', 'is_current', 'description_en', 'description_mm', 'sort_order'])]
class Experience extends Model
{
    use HasBilingualFields, SoftDeletes;

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'is_current' => 'boolean',
        ];
    }
}
