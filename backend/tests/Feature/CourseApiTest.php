<?php

namespace Tests\Feature;

use App\Enums\CourseStatus;
use App\Enums\PublishStatus;
use App\Enums\UserRole;
use App\Models\Course;
use App\Models\CourseCategory;
use App\Models\CourseSection;
use App\Models\Lesson;
use App\Models\LessonResource;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CourseApiTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    private function asAdmin(User $admin)
    {
        return $this->actingAs($admin, 'web');
    }

    private function makeCourse(array $attributes = []): Course
    {
        return Course::create(array_merge([
            'title_en' => 'Test Course',
            'slug' => 'test-course-'.fake()->unique()->numberBetween(1, 99999),
            'status' => CourseStatus::Published,
            'price' => 0,
            'currency' => 'MMK',
            'level' => 'beginner',
        ], $attributes));
    }

    private function makeCurriculum(Course $course, int $lessonDuration = 10): array
    {
        $section = CourseSection::create([
            'course_id' => $course->id,
            'title_en' => 'Section One',
        ]);
        $lesson = Lesson::create([
            'section_id' => $section->id,
            'title_en' => 'Lesson One',
            'video_url' => 'https://youtube.com/watch?v=abc',
            'duration_minutes' => $lessonDuration,
            'is_preview' => true,
            'status' => PublishStatus::Published,
        ]);

        return [$section, $lesson];
    }

    // ---------- Admin ----------

    public function test_admin_can_crud_course_category(): void
    {
        $admin = $this->admin();

        $cat = $this->asAdmin($admin)->postJson('/api/v1/admin/course-categories', [
            'name_en' => 'Web Development', 'name_mm' => 'ဝဘ်ဖွံ့ဖြိုးရေး',
        ]);
        $cat->assertCreated()->assertJsonPath('data.slug', 'web-development');
        $catId = $cat->json('data.id');

        $this->asAdmin($admin)->putJson("/api/v1/admin/course-categories/{$catId}", [
            'name_en' => 'Programming',
        ])->assertOk()->assertJsonPath('data.slug', 'programming');

        $this->asAdmin($admin)->deleteJson("/api/v1/admin/course-categories/{$catId}")->assertOk();
        $this->assertSoftDeleted('course_categories', ['id' => $catId]);
    }

    public function test_admin_can_create_course_with_auto_slug_and_stats(): void
    {
        $admin = $this->admin();
        $category = CourseCategory::create(['name_en' => 'Dev', 'slug' => 'dev']);

        $course = $this->makeCourse(['status' => CourseStatus::Draft]);
        $this->makeCurriculum($course, 15);
        $course->recalculateStats();

        $this->assertSame(1, $course->fresh()->total_lessons);
        $this->assertSame(15, $course->fresh()->total_duration_minutes);

        $response = $this->asAdmin($admin)->postJson('/api/v1/admin/courses', [
            'category_id' => $category->id,
            'title_en' => 'Laravel Masterclass',
            'title_mm' => 'လာရဝဲလ် မာစတာကလတ်စ်',
            'price' => 50000,
            'level' => 'intermediate',
            'status' => 'published',
            'is_featured' => true,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'laravel-masterclass')
            ->assertJsonPath('data.is_free', false)
            ->assertJsonPath('data.price', 50000);
    }

    public function test_admin_can_manage_sections_lessons_and_resources(): void
    {
        Storage::fake('local');
        $admin = $this->admin();
        $course = $this->makeCourse();

        $section = $this->asAdmin($admin)->postJson('/api/v1/admin/course-sections', [
            'course_id' => $course->id,
            'title_en' => 'Getting Started',
        ]);
        $section->assertCreated();
        $sectionId = $section->json('data.id');

        $lesson = $this->asAdmin($admin)->postJson('/api/v1/admin/lessons', [
            'section_id' => $sectionId,
            'title_en' => 'Intro',
            'video_url' => 'https://youtube.com/watch?v=xyz',
            'duration_minutes' => 8,
            'is_preview' => true,
            'status' => 'published',
        ]);
        $lesson->assertCreated()->assertJsonPath('data.is_preview', true);
        $lessonId = $lesson->json('data.id');

        $file = UploadedFile::fake()->create('notes.pdf', 100, 'application/pdf');
        $resource = $this->asAdmin($admin)->postJson('/api/v1/admin/lesson-resources', [
            'lesson_id' => $lessonId,
            'title' => 'Slides',
            'type' => 'pdf',
            'file' => $file,
        ]);
        $resource->assertCreated()->assertJsonPath('data.type', 'pdf');

        // Stats recalc counted the published lesson.
        $this->assertSame(1, $course->fresh()->total_lessons);
        $this->assertSame(8, $course->fresh()->total_duration_minutes);

        // Resource file stored on private disk, never public.
        $path = LessonResource::firstOrFail()->file_path;
        Storage::disk('local')->assertExists($path);
        $this->assertStringStartsWith('lesson-resources/', $path);

        $this->asAdmin($admin)->deleteJson("/api/v1/admin/lesson-resources/{$resource->json('data.id')}")->assertOk();
        Storage::disk('local')->assertMissing($path);
    }

    public function test_admin_course_endpoints_forbidden_for_learner(): void
    {
        $learner = User::factory()->create(['role' => UserRole::Learner]);

        $this->actingAs($learner, 'web')->getJson('/api/v1/admin/courses')->assertForbidden();
        $this->actingAs($learner, 'web')->postJson('/api/v1/admin/courses', ['title_en' => 'X'])->assertForbidden();
        $this->actingAs($learner, 'web')->getJson('/api/v1/admin/course-categories')->assertForbidden();
    }

    // ---------- Public ----------

    public function test_public_courses_only_shows_published(): void
    {
        $this->makeCourse(['title_en' => 'Visible', 'slug' => 'visible-course']);
        $this->makeCourse(['title_en' => 'Hidden Draft', 'slug' => 'hidden-course', 'status' => CourseStatus::Draft]);
        $this->makeCourse(['title_en' => 'Archived', 'slug' => 'archived-course', 'status' => CourseStatus::Archived]);

        $response = $this->getJson('/api/v1/public/courses');
        $response->assertOk()->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/public/courses/hidden-course')->assertNotFound();
        $this->getJson('/api/v1/public/courses/visible-course')->assertOk();
    }

    public function test_public_course_detail_shows_curriculum_and_localizes(): void
    {
        $course = $this->makeCourse([
            'title_en' => 'English Title', 'title_mm' => 'မြန်မာခေါင်းစဉ်',
            'slug' => 'localized-course',
            'description_en' => 'EN desc', 'description_mm' => 'မြန်မာဖော်ပြချက်',
        ]);
        [$section, $lesson] = $this->makeCurriculum($course);

        $this->getJson('/api/v1/public/courses/localized-course?locale=my')
            ->assertOk()
            ->assertJsonPath('data.title', 'မြန်မာခေါင်းစဉ်')
            ->assertJsonPath('data.description', 'မြန်မာဖော်ပြချက်')
            ->assertJsonPath('data.curriculum.0.lessons.0.title', 'Lesson One')
            ->assertJsonPath('data.curriculum.0.lessons.0.video_url', 'https://youtube.com/watch?v=abc');

        // English fallback when mm missing.
        $this->makeCourse(['title_en' => 'Only EN', 'title_mm' => null, 'slug' => 'en-only-course']);
        $this->getJson('/api/v1/public/courses/en-only-course?locale=my')
            ->assertOk()
            ->assertJsonPath('data.title', 'Only EN');
    }

    public function test_public_course_filters_and_categories(): void
    {
        $category = CourseCategory::create(['name_en' => 'Backend', 'slug' => 'backend']);
        $this->makeCourse(['title_en' => 'Free PHP', 'slug' => 'free-php', 'price' => 0, 'category_id' => $category->id]);
        $this->makeCourse(['title_en' => 'Paid Laravel', 'slug' => 'paid-laravel', 'price' => 100000, 'level' => 'advanced']);

        $this->getJson('/api/v1/public/courses?free=true')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/courses?category=backend')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/courses?level=advanced')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/courses?search=PHP')->assertJsonCount(1, 'data');

        $this->getJson('/api/v1/public/course-categories')
            ->assertOk()
            ->assertJsonPath('data.0.slug', 'backend');
    }
}
