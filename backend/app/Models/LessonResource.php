<?php

namespace App\Models;

use App\Enums\ResourceType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['lesson_id', 'title', 'type', 'file_path', 'original_name', 'mime_type', 'file_size', 'external_url', 'sort_order'])]
class LessonResource extends Model
{
    use SoftDeletes;

    protected function casts(): array
    {
        return [
            'type' => ResourceType::class,
            'file_size' => 'integer',
        ];
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }
}
