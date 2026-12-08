<?php

namespace App\Http\Resources\Api\V1\Learner;

use App\Http\Resources\Concerns\ResolvesRequestLocale;
use App\Support\MediaUrl;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EnrollmentResource extends JsonResource
{
    use ResolvesRequestLocale;

    public function toArray(Request $request): array
    {
        $locale = $this->requestLocale($request);
        $course = $this->course;
        $totalLessons = $course->total_lessons;
        $completed = $this->lessonProgress->where('is_completed', true)->count();

        return [
            'id' => $this->id,
            'status' => $this->status->value,
            'enrolled_at' => $this->enrolled_at,
            'course' => [
                'id' => $course->id,
                'slug' => $course->slug,
                'title' => $course->localized('title', $locale),
                'thumbnail_url' => MediaUrl::url($course->thumbnail),
                'level' => $course->level->value,
                'total_lessons' => $totalLessons,
                'total_duration_minutes' => $course->total_duration_minutes,
            ],
            'progress' => [
                'completed_lessons' => $completed,
                'total_lessons' => $totalLessons,
                'percent' => $totalLessons > 0 ? (int) round($completed / $totalLessons * 100) : 0,
            ],
        ];
    }
}
