<?php

namespace Tests\Feature;

use App\Enums\PostStatus;
use App\Enums\UserRole;
use App\Models\BlogCategory;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BlogApiTest extends TestCase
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

    private function makePost(array $attributes = []): Post
    {
        return Post::create(array_merge([
            'title_en' => 'Test Post',
            'slug' => 'test-post-'.fake()->unique()->numberBetween(1, 99999),
            'status' => PostStatus::Published,
            'published_at' => now(),
        ], $attributes));
    }

    // ---------- Admin ----------

    public function test_admin_can_crud_blog_category_and_tag(): void
    {
        $admin = $this->admin();

        $cat = $this->asAdmin($admin)->postJson('/api/v1/admin/blog-categories', [
            'name_en' => 'Tutorials', 'name_mm' => 'သင်ခန်းစာများ',
        ]);
        $cat->assertCreated()->assertJsonPath('data.slug', 'tutorials');
        $catId = $cat->json('data.id');

        $this->asAdmin($admin)->putJson("/api/v1/admin/blog-categories/{$catId}", [
            'name_en' => 'Guides',
        ])->assertOk()->assertJsonPath('data.slug', 'guides');

        $tag = $this->asAdmin($admin)->postJson('/api/v1/admin/tags', ['name' => 'Laravel']);
        $tag->assertCreated()->assertJsonPath('data.slug', 'laravel');
    }

    public function test_admin_post_create_syncs_tags_and_sanitizes_content(): void
    {
        $admin = $this->admin();
        $category = BlogCategory::create(['name_en' => 'Tech', 'slug' => 'tech']);
        $tag = Tag::create(['name' => 'PHP', 'slug' => 'php']);

        $response = $this->asAdmin($admin)->postJson('/api/v1/admin/posts', [
            'title_en' => 'My First Post',
            'category_id' => $category->id,
            'tag_ids' => [$tag->id],
            'content_en' => '<p>Hello</p><script>alert(1)</script><a href="https://x.com" onclick="evil()">link</a>',
            'status' => 'published',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'my-first-post')
            ->assertJsonPath('data.status', 'published');

        $post = Post::where('slug', 'my-first-post')->firstOrFail();
        $this->assertNotNull($post->published_at);
        $this->assertEqualsCanonicalizing([$tag->id], $post->tags->pluck('id')->all());
        $this->assertStringNotContainsString('<script', $post->content_en);
        $this->assertStringNotContainsString('onclick', $post->content_en);
        $this->assertStringContainsString('<p>Hello</p>', $post->content_en);
    }

    public function test_post_status_workflow(): void
    {
        $admin = $this->admin();

        // Draft has no published_at.
        $draft = $this->asAdmin($admin)->postJson('/api/v1/admin/posts', [
            'title_en' => 'Draft Post', 'status' => 'draft',
        ]);
        $draft->assertCreated()->assertJsonPath('data.status', 'draft');
        $this->assertNull(Post::where('slug', 'draft-post')->first()->published_at);

        // Scheduled requires published_at.
        $this->asAdmin($admin)->postJson('/api/v1/admin/posts', [
            'title_en' => 'Scheduled Post', 'status' => 'scheduled',
        ])->assertUnprocessable()->assertJsonValidationErrors('published_at');

        $future = now()->addDay();
        $this->asAdmin($admin)->postJson('/api/v1/admin/posts', [
            'title_en' => 'Scheduled Post', 'status' => 'scheduled',
            'published_at' => $future->toIso8601String(),
        ])->assertCreated()->assertJsonPath('data.status', 'scheduled');
    }

    public function test_admin_blog_endpoints_forbidden_for_learner(): void
    {
        $learner = User::factory()->create(['role' => UserRole::Learner]);

        $this->actingAs($learner, 'web')->getJson('/api/v1/admin/posts')->assertForbidden();
        $this->actingAs($learner, 'web')->postJson('/api/v1/admin/posts', ['title_en' => 'X'])->assertForbidden();
    }

    // ---------- Public ----------

    public function test_public_blog_only_shows_published_posts(): void
    {
        $this->makePost(['title_en' => 'Visible', 'slug' => 'visible']);
        $this->makePost(['title_en' => 'Hidden Draft', 'slug' => 'hidden-draft', 'status' => PostStatus::Draft, 'published_at' => null]);
        $this->makePost(['title_en' => 'Future', 'slug' => 'future', 'published_at' => now()->addDay()]);

        $response = $this->getJson('/api/v1/public/blog');

        $response->assertOk()->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/blog/hidden-draft')->assertNotFound();
        $this->getJson('/api/v1/public/blog/visible')->assertOk()
            ->assertJsonPath('data.title', 'Visible');
    }

    public function test_public_blog_filters_by_category_tag_and_search(): void
    {
        $category = BlogCategory::create(['name_en' => 'Tutorials', 'slug' => 'tutorials']);
        $tag = Tag::create(['name' => 'Laravel', 'slug' => 'laravel']);

        $post = $this->makePost([
            'title_en' => 'Laravel Tips', 'slug' => 'laravel-tips',
            'category_id' => $category->id, 'excerpt_en' => 'Learn Laravel daily',
        ]);
        $post->tags()->sync([$tag->id]);

        $this->makePost(['title_en' => 'Other Post', 'slug' => 'other-post']);

        $this->getJson('/api/v1/public/blog?category=tutorials')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/blog?tag=laravel')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/blog?search=Tips')->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/public/blog?search=nomatch')->assertJsonCount(0, 'data');
    }

    public function test_public_blog_localizes_and_counts_views(): void
    {
        $this->makePost([
            'title_en' => 'English Post', 'title_mm' => 'မြန်မာပို့စ်',
            'slug' => 'localized-post',
        ]);

        $this->getJson('/api/v1/public/blog/localized-post?locale=my')
            ->assertJsonPath('data.title', 'မြန်မာပို့စ်');

        $post = Post::where('slug', 'localized-post')->first();
        $viewsBefore = $post->views;
        $this->getJson('/api/v1/public/blog/localized-post');
        $this->assertSame($viewsBefore + 1, $post->fresh()->views);
    }
}
