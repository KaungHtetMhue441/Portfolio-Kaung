<?php

namespace App\Models;

use App\Enums\PublishStatus;
use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['title_en', 'title_mm', 'slug', 'summary_en', 'summary_mm', 'description_en', 'description_mm', 'cover_image', 'live_url', 'repo_url', 'start_date', 'end_date', 'is_featured', 'status', 'sort_order'])]
class Project extends Model
{
    use HasBilingualFields, SoftDeletes;

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'is_featured' => 'boolean',
            'status' => PublishStatus::class,
        ];
    }

    public function media(): BelongsToMany
    {
        return $this->belongsToMany(Media::class, 'project_media')
            ->withPivot(['type', 'sort_order'])
            ->withTimestamps()
            ->orderByPivot('sort_order');
    }

    public function technologies(): BelongsToMany
    {
        return $this->belongsToMany(Technology::class, 'project_technologies');
    }

    public function skills(): BelongsToMany
    {
        return $this->belongsToMany(Skill::class, 'project_skills');
    }
}
