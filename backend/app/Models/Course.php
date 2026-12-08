<?php

namespace App\Models;

use App\Enums\CourseLevel;
use App\Enums\CourseStatus;
use App\Enums\PublishStatus;
use App\Models\Concerns\HasBilingualFields;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['category_id', 'title_en', 'title_mm', 'slug', 'description_en', 'description_mm', 'thumbnail', 'price', 'currency', 'level', 'status', 'is_featured', 'total_lessons', 'total_duration_minutes'])]
class Course extends Model
{
    use HasBilingualFields, SoftDeletes;

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'level' => CourseLevel::class,
            'status' => CourseStatus::class,
            'is_featured' => 'boolean',
            'total_lessons' => 'integer',
            'total_duration_minutes' => 'integer',
        ];
    }

    public function isFree(): bool
    {
        return $this->price === 0;
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(CourseCategory::class, 'category_id');
    }

    public function sections(): HasMany
    {
        return $this->hasMany(CourseSection::class)->orderBy('sort_order');
    }

    public function lessons(): HasManyThrough
    {
        return $this->hasManyThrough(
            Lesson::class,
            CourseSection::class,
            'course_id',
            'section_id',
            'id',
            'id'
        );
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', CourseStatus::Published);
    }

    /**
     * Recount published lessons and total duration after curriculum changes.
     */
    public function recalculateStats(): void
    {
        $lessons = $this->lessons()->where('status', PublishStatus::Published)->get();

        $this->forceFill([
            'total_lessons' => $lessons->count(),
            'total_duration_minutes' => (int) $lessons->sum('duration_minutes'),
        ])->save();
    }
}
