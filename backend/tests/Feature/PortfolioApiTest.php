<?php

namespace Tests\Feature;

use App\Enums\PublishStatus;
use App\Enums\UserRole;
use App\Models\Media;
use App\Models\Project;
use App\Models\Skill;
use App\Models\Technology;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PortfolioApiTest extends TestCase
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

    // ---------- Public visibility ----------

    public function test_public_projects_only_returns_published(): void
    {
        Project::create([
            'title_en' => 'Published One', 'slug' => 'published-one',
            'status' => PublishStatus::Published,
        ]);
        Project::create([
            'title_en' => 'Draft One', 'slug' => 'draft-one',
            'status' => PublishStatus::Draft,
        ]);

        $response = $this->getJson('/api/v1/public/projects');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'published-one');
    }

    public function test_public_project_show_404s_for_draft(): void
    {
        Project::create([
            'title_en' => 'Secret', 'slug' => 'secret',
            'status' => PublishStatus::Draft,
        ]);

        $this->getJson('/api/v1/public/projects/secret')->assertNotFound();
    }

    public function test_public_project_localizes_fields_with_fallback(): void
    {
        Project::create([
            'title_en' => 'English Title', 'title_mm' => 'မြန်မာခေါင်းစဉ်',
            'slug' => 'localized', 'status' => PublishStatus::Published,
        ]);

        $en = $this->getJson('/api/v1/public/projects/localized?locale=en');
        $en->assertJsonPath('data.title', 'English Title');

        $my = $this->getJson('/api/v1/public/projects/localized?locale=my');
        $my->assertJsonPath('data.title', 'မြန်မာခေါင်းစဉ်');

        // Missing Myanmar translation falls back to English.
        Project::create([
            'title_en' => 'EN Only', 'slug' => 'en-only',
            'status' => PublishStatus::Published,
        ]);
        $this->getJson('/api/v1/public/projects/en-only?locale=my')
            ->assertJsonPath('data.title', 'EN Only');
    }

    public function test_public_featured_filter(): void
    {
        Project::create(['title_en' => 'Feat', 'slug' => 'feat', 'status' => PublishStatus::Published, 'is_featured' => true]);
        Project::create(['title_en' => 'Normal', 'slug' => 'normal', 'status' => PublishStatus::Published]);

        $this->getJson('/api/v1/public/projects?featured=1')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'feat');
    }

    public function test_public_catalog_endpoints_return_data(): void
    {
        Skill::create(['name_en' => 'PHP', 'is_featured' => true]);
        Technology::create(['name' => 'Laravel']);

        $this->getJson('/api/v1/public/skills')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/technologies')->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/experiences')->assertOk();
        $this->getJson('/api/v1/public/educations')->assertOk();
        $this->getJson('/api/v1/public/social-links')->assertOk();
        $this->getJson('/api/v1/public/settings')->assertOk();
    }

    public function test_contact_message_is_stored(): void
    {
        $response = $this->postJson('/api/v1/public/contact', [
            'name' => 'Visitor',
            'email' => 'visitor@example.com',
            'message' => 'Hello there',
        ]);

        $response->assertCreated()->assertJsonPath('success', true);
        $this->assertDatabaseHas('contact_messages', ['email' => 'visitor@example.com']);
    }

    // ---------- Admin authorization ----------

    public function test_admin_endpoints_require_admin_role(): void
    {
        $this->getJson('/api/v1/admin/skills')->assertUnauthorized();

        $learner = User::factory()->create(['role' => UserRole::Learner]);

        $this->actingAs($learner, 'web')->getJson('/api/v1/admin/skills')->assertForbidden();
        $this->actingAs($learner, 'web')->postJson('/api/v1/admin/skills', ['name_en' => 'X'])->assertForbidden();
    }

    // ---------- Admin CRUD ----------

    public function test_admin_can_crud_skill(): void
    {
        $admin = $this->admin();

        $created = $this->asAdmin($admin)->postJson('/api/v1/admin/skills', [
            'name_en' => 'TypeScript', 'name_mm' => 'တိုင်ပ်စကရစ်', 'level' => 90, 'is_featured' => true,
        ]);
        $created->assertCreated()->assertJsonPath('data.name_en', 'TypeScript');
        $id = $created->json('data.id');

        $this->asAdmin($admin)->putJson("/api/v1/admin/skills/{$id}", [
            'name_en' => 'TypeScript', 'level' => 95,
        ])->assertOk()->assertJsonPath('data.level', 95);

        $this->asAdmin($admin)->getJson('/api/v1/admin/skills?featured=1')
            ->assertJsonCount(1, 'data');

        $this->asAdmin($admin)->deleteJson("/api/v1/admin/skills/{$id}")
            ->assertOk();
        $this->assertSoftDeleted('skills', ['id' => $id]);
    }

    public function test_admin_project_create_generates_slug_and_syncs_relations(): void
    {
        $admin = $this->admin();
        $tech = Technology::create(['name' => 'Next.js']);
        $skill = Skill::create(['name_en' => 'React']);
        $media = Media::create([
            'disk' => 'public', 'path' => 'portfolio/a.png', 'filename' => 'a.png',
            'mime_type' => 'image/png', 'size' => 100,
        ]);

        $response = $this->asAdmin($admin)->postJson('/api/v1/admin/projects', [
            'title_en' => 'My Cool App',
            'title_mm' => 'ကျွန်ုပ်၏ အက်ပ်',
            'summary_en' => 'A summary',
            'status' => 'published',
            'is_featured' => true,
            'technology_ids' => [$tech->id],
            'skill_ids' => [$skill->id],
            'media' => [['media_id' => $media->id, 'type' => 'image', 'sort_order' => 0]],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'my-cool-app')
            ->assertJsonPath('data.status', 'published');

        $project = Project::where('slug', 'my-cool-app')->firstOrFail();
        $this->assertEqualsCanonicalizing([$tech->id], $project->technologies->pluck('id')->all());
        $this->assertEqualsCanonicalizing([$skill->id], $project->skills->pluck('id')->all());
        $this->assertCount(1, $project->media);
        $this->assertSame('image', $project->media->first()->pivot->type);
    }

    public function test_project_slug_changes_when_title_changes(): void
    {
        $admin = $this->admin();
        $project = Project::create(['title_en' => 'Old Name', 'slug' => 'old-name']);

        $this->asAdmin($admin)->putJson("/api/v1/admin/projects/{$project->id}", [
            'title_en' => 'New Name',
        ])->assertOk()->assertJsonPath('data.slug', 'new-name');
    }

    public function test_admin_media_upload_and_delete(): void
    {
        Storage::fake('public');
        $admin = $this->admin();

        $response = $this->asAdmin($admin)->post('/api/v1/admin/media', [
            'file' => UploadedFile::fake()->image('cover.jpg', 100, 100),
            'collection' => 'projects',
        ]);

        $response->assertCreated()->assertJsonPath('data.collection', 'projects');
        $id = $response->json('data.id');

        Storage::disk('public')->assertExists($response->json('data.path'));

        $this->asAdmin($admin)->deleteJson("/api/v1/admin/media/{$id}")->assertOk();
        Storage::disk('public')->assertMissing($response->json('data.path'));
        $this->assertSoftDeleted('media', ['id' => $id]);
    }

    public function test_admin_profile_upsert(): void
    {
        $admin = $this->admin();

        $this->asAdmin($admin)->getJson('/api/v1/admin/profile')
            ->assertOk()->assertJsonPath('data', null);

        $this->asAdmin($admin)->putJson('/api/v1/admin/profile', [
            'headline_en' => 'Full-Stack Developer',
            'bio_mm' => 'မိတ်ဆက်',
        ])->assertOk()->assertJsonPath('data.headline_en', 'Full-Stack Developer');

        // Public profile resolves the admin's profile.
        $this->getJson('/api/v1/public/profile?locale=my')
            ->assertJsonPath('data.bio', 'မိတ်ဆက်');
    }
}
