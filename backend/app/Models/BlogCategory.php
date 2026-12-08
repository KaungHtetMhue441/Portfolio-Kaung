<?php

namespace App\Models;

use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['name_en', 'name_mm', 'slug', 'description_en', 'description_mm', 'sort_order'])]
class BlogCategory extends Model
{
    use HasBilingualFields, SoftDeletes;

    public function posts(): HasMany
    {
        return $this->hasMany(Post::class, 'category_id');
    }
}
