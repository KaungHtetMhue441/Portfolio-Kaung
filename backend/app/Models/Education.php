<?php

namespace App\Models;

use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['degree_en', 'degree_mm', 'institution', 'institution_url', 'location_en', 'location_mm', 'start_year', 'end_year', 'description_en', 'description_mm', 'sort_order'])]
class Education extends Model
{
    // Laravel 13's pluralizer leaves 'education' singular; pin the table name.
    protected $table = 'educations';

    use HasBilingualFields, SoftDeletes;

    protected function casts(): array
    {
        return [
            'start_year' => 'integer',
            'end_year' => 'integer',
        ];
    }
}
