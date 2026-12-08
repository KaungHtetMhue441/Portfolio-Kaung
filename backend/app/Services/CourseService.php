<?php

namespace App\Services;

use App\Models\Course;
use Illuminate\Support\Facades\DB;

class CourseService
{
    public function __construct(private readonly SlugService $slugService) {}

    public function create(array $data): Course
    {
        return DB::transaction(function () use ($data) {
            $course = new Course;
            $course->fill(collect($data)->except('slug')->all());
            $course->slug = $this->slugService->unique(Course::class, $data['title_en']);
            $course->save();
            $course->recalculateStats();

            return $course->fresh('category');
        });
    }

    public function update(Course $course, array $data): Course
    {
        return DB::transaction(function () use ($course, $data) {
            if (isset($data['title_en']) && $data['title_en'] !== $course->title_en) {
                $course->slug = $this->slugService->unique(Course::class, $data['title_en'], $course->id);
            }

            $course->fill(collect($data)->except('slug')->all());
            $course->save();

            return $course->fresh('category');
        });
    }
}
