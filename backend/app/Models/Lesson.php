<?php

namespace App\Models;

use App\Enums\PublishStatus;
use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOneThrough;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['section_id', 'title_en', 'title_mm', 'content_en', 'content_mm', 'video_url', 'duration_minutes', 'is_preview', 'status', 'sort_order'])]
class Lesson extends Model
{
    use HasBilingualFields, SoftDeletes;

    protected function casts(): array
    {
        return [
            'is_preview' => 'boolean',
            'duration_minutes' => 'integer',
            'status' => PublishStatus::class,
        ];
    }

    public function section(): BelongsTo
    {
        return $this->belongsTo(CourseSection::class, 'section_id');
    }

    public function course(): HasOneThrough
    {
        return $this->hasOneThrough(
            Course::class,
            CourseSection::class,
            'id',
            'id',
            'section_id',
            'course_id'
        );
    }

    public function resources(): HasMany
    {
        return $this->hasMany(LessonResource::class)->orderBy('sort_order');
    }
}
