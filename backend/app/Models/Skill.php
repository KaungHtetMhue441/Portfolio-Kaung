<?php

namespace App\Models;

use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['name_en', 'name_mm', 'icon', 'level', 'sort_order', 'is_featured'])]
class Skill extends Model
{
    use HasBilingualFields, SoftDeletes;

    protected function casts(): array
    {
        return [
            'is_featured' => 'boolean',
            'level' => 'integer',
        ];
    }
}
