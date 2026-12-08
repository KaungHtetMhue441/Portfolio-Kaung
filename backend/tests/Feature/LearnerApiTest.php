<?php

namespace Tests\Feature;

use App\Enums\CourseStatus;
use App\Enums\EnrollmentStatus;
use App\Enums\PublishStatus;
use App\Enums\UserRole;
use App\Models\Course;
use App\Models\CourseSection;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonProgress;
use App\Models\LessonResource;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LearnerApiTest extends TestCase
{
    use RefreshDatabase;

    private function learner(): User
    {
        return User::factory()->create(['role' => UserRole::Learner]);
    }

    private function makeCourse(array $attributes = []): Course
    {
        return Course::create(array_merge([
            'title_en' => 'Course',
            'slug' => 'course-'.fake()->unique()->numberBetween(1, 99999),
            'status' => CourseStatus::Published,
            'price' => 0,
            'currency' => 'MMK',
            'level' => 'beginner',
        ], $attributes));
    }

    private function makeCurriculum(Course $course, bool $preview = false): array
    {
        $section = CourseSection::create(['course_id' => $course->id, 'title_en' => 'S1']);
        $lesson = Lesson::create([
            'section_id' => $section->id,
            'title_en' => 'L1',
            'video_url' => 'https://youtube.com/watch?v=x',
            'duration_minutes' => 10,
            'is_preview' => $preview,
            'status' => PublishStatus::Published,
        ]);
        $course->recalculateStats();

        return [$section, $lesson];
    }

    private function enroll(User $user, Course $course): Enrollment
    {
        return Enrollment::create([
            'user_id' => $user->id,
            'course_id' => $course->id,
            'status' => EnrollmentStatus::Active,
            'enrolled_at' => now(),
        ]);
    }

    // ---------- Enrollment ----------

    public function test_learner_can_enroll_in_free_course_only(): void
    {
        $learner = $this->learner();
        $free = $this->makeCourse(['price' => 0]);
        $paid = $this->makeCourse(['price' => 50000, 'slug' => 'paid-'.fake()->unique()->numberBetween(1, 99999)]);
        $draft = $this->makeCourse(['status' => CourseStatus::Draft, 'slug' => 'draft-'.fake()->unique()->numberBetween(1, 99999)]);

        $this->actingAs($learner, 'web')->postJson('/api/v1/learner/enrollments', ['course_id' => $free->id])
            ->assertCreated()->assertJsonPath('data.status', 'active');

        // Paid course → must order instead.
        $this->actingAs($learner, 'web')->postJson('/api/v1/learner/enrollments', ['course_id' => $paid->id])
            ->assertUnprocessable();

        // Draft course → not found.
        $this->actingAs($learner, 'web')->postJson('/api/v1/learner/enrollments', ['course_id' => $draft->id])
            ->assertNotFound();

        // Duplicate enrollment rejected.
        $this->actingAs($learner, 'web')->postJson('/api/v1/learner/enrollments', ['course_id' => $free->id])
            ->assertUnprocessable();
    }

    public function test_my_courses_shows_progress(): void
    {
        $learner = $this->learner();
        $course = $this->makeCourse();
        [, $lesson] = $this->makeCurriculum($course);
        $enrollment = $this->enroll($learner, $course);

        $this->actingAs($learner, 'web')->postJson("/api/v1/learner/lessons/{$lesson->id}/progress", ['completed' => true])
            ->assertOk();

        $this->actingAs($learner, 'web')->getJson('/api/v1/learner/enrollments')
            ->assertOk()
            ->assertJsonPath('data.0.progress.completed_lessons', 1)
            ->assertJsonPath('data.0.progress.percent', 100);
    }

    // ---------- Learning access ----------

    public function test_learn_page_locks_content_without_enrollment(): void
    {
        $learner = $this->learner();
        $course = $this->makeCourse(['price' => 1000]);
        [, $lesson] = $this->makeCurriculum($course, preview: false);

        $response = $this->actingAs($learner, 'web')
            ->getJson("/api/v1/learner/courses/{$course->id}/learn");

        $response->assertOk()
            ->assertJsonPath('data.is_enrolled', false)
            ->assertJsonPath('data.sections.0.lessons.0.has_access', false)
            ->assertJsonPath('data.sections.0.lessons.0.video_url', null);
    }

    public function test_preview_lesson_accessible_without_enrollment(): void
    {
        $learner = $this->learner();
        $course = $this->makeCourse(['price' => 1000]);
        [, $previewLesson] = $this->makeCurriculum($course, preview: true);

        $this->actingAs($learner, 'web')
            ->getJson("/api/v1/learner/courses/{$course->id}/learn")
            ->assertOk()
            ->assertJsonPath('data.sections.0.lessons.0.has_access', true)
            ->assertJsonPath('data.sections.0.lessons.0.video_url', 'https://youtube.com/watch?v=x');
    }

    public function test_enrolled_learner_sees_full_content_and_tracks_progress(): void
    {
        $learner = $this->learner();
        $course = $this->makeCourse(['price' => 1000]);
        [, $lesson] = $this->makeCurriculum($course);
        $this->enroll($learner, $course);

        $this->actingAs($learner, 'web')
            ->getJson("/api/v1/learner/courses/{$course->id}/learn")
            ->assertOk()
            ->assertJsonPath('data.is_enrolled', true)
            ->assertJsonPath('data.sections.0.lessons.0.has_access', true)
            ->assertJsonPath('data.sections.0.lessons.0.is_completed', false);

        // Mark complete, then verify flag flips.
        $this->actingAs($learner, 'web')
            ->postJson("/api/v1/learner/lessons/{$lesson->id}/progress", ['completed' => true])
            ->assertOk();

        $this->actingAs($learner, 'web')
            ->getJson("/api/v1/learner/courses/{$course->id}/learn")
            ->assertJsonPath('data.sections.0.lessons.0.is_completed', true);

        // Unmark.
        $this->actingAs($learner, 'web')
            ->postJson("/api/v1/learner/lessons/{$lesson->id}/progress", ['completed' => false])
            ->assertOk();
    }

    public function test_progress_requires_enrollment(): void
    {
        $learner = $this->learner();
        $course = $this->makeCourse(['price' => 1000]);
        [, $lesson] = $this->makeCurriculum($course);

        $this->actingAs($learner, 'web')
            ->postJson("/api/v1/learner/lessons/{$lesson->id}/progress", ['completed' => true])
            ->assertUnprocessable();
    }

    // ---------- Resource downloads ----------

    public function test_resource_download_requires_enrollment_or_preview(): void
    {
        Storage::fake('local');
        $learner = $this->learner();
        $course = $this->makeCourse(['price' => 1000]);
        [, $lesson] = $this->makeCurriculum($course, preview: false);

        Storage::disk('local')->put('lesson-resources/test.pdf', 'PDF-CONTENT');
        $resource = LessonResource::create([
            'lesson_id' => $lesson->id,
            'title' => 'Notes',
            'type' => 'pdf',
            'file_path' => 'lesson-resources/test.pdf',
            'original_name' => 'notes.pdf',
            'mime_type' => 'application/pdf',
            'file_size' => 10,
        ]);

        // Not enrolled, not preview → 403.
        $this->actingAs($learner, 'web')
            ->get("/api/v1/learner/resources/{$resource->id}/download")
            ->assertForbidden();

        // Enroll → download succeeds.
        $this->enroll($learner, $course);
        $response = $this->actingAs($learner, 'web')
            ->get("/api/v1/learner/resources/{$resource->id}/download");
        $response->assertOk();
    }

    public function test_preview_lesson_resource_downloadable_without_enrollment(): void
    {
        Storage::fake('local');
        $learner = $this->learner();
        $course = $this->makeCourse(['price' => 1000]);
        [, $lesson] = $this->makeCurriculum($course, preview: true);

        Storage::disk('local')->put('lesson-resources/prev.pdf', 'PREVIEW');
        $resource = LessonResource::create([
            'lesson_id' => $lesson->id,
            'title' => 'Preview notes',
            'type' => 'pdf',
            'file_path' => 'lesson-resources/prev.pdf',
            'original_name' => 'prev.pdf',
            'mime_type' => 'application/pdf',
            'file_size' => 7,
        ]);

        $this->actingAs($learner, 'web')
            ->get("/api/v1/learner/resources/{$resource->id}/download")
            ->assertOk();
    }

    public function test_dashboard_returns_stats(): void
    {
        $learner = $this->learner();
        $course = $this->makeCourse();
        [, $lesson] = $this->makeCurriculum($course);
        $enrollment = $this->enroll($learner, $course);

        LessonProgress::create([
            'enrollment_id' => $enrollment->id,
            'lesson_id' => $lesson->id,
            'is_completed' => true,
            'completed_at' => now(),
        ]);

        $this->actingAs($learner, 'web')->getJson('/api/v1/learner/dashboard')
            ->assertOk()
            ->assertJsonPath('data.enrolled_courses', 1)
            ->assertJsonPath('data.completed_lessons', 1);
    }

    public function test_learner_endpoints_forbidden_for_admin_and_guests(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin, 'web')->getJson('/api/v1/learner/enrollments')->assertForbidden();
        $this->actingAs($admin, 'web')->getJson('/api/v1/learner/dashboard')->assertForbidden();

        // Truly unauthenticated — forget guards so no user lingers.
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/learner/enrollments')->assertUnauthorized();
    }
}
