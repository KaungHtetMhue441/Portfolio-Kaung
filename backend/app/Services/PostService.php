<?php

namespace App\Services;

use App\Enums\PostStatus;
use App\Models\Post;
use Illuminate\Support\Facades\DB;
use Mews\Purifier\Facades\Purifier;

class PostService
{
    public function __construct(private readonly SlugService $slugService) {}

    public function create(array $data, int $authorId): Post
    {
        return DB::transaction(function () use ($data, $authorId) {
            $post = new Post;
            $post->fill($this->payload($data));
            $post->author_id = $authorId;
            $post->slug = $this->slugService->unique(Post::class, $data['title_en']);
            $this->applyPublishingRules($post, $data);
            $post->save();

            $post->tags()->sync($data['tag_ids'] ?? []);

            return $post->fresh(['category', 'tags']);
        });
    }

    public function update(Post $post, array $data): Post
    {
        return DB::transaction(function () use ($post, $data) {
            if (isset($data['title_en']) && $data['title_en'] !== $post->title_en) {
                $post->slug = $this->slugService->unique(Post::class, $data['title_en'], $post->id);
            }

            $post->fill($this->payload($data));
            $this->applyPublishingRules($post, $data);
            $post->save();

            if (array_key_exists('tag_ids', $data)) {
                $post->tags()->sync($data['tag_ids'] ?? []);
            }

            return $post->fresh(['category', 'tags']);
        });
    }

    /**
     * Sanitize rich-text fields and normalize the publishing workflow.
     */
    private function payload(array $data): array
    {
        $payload = collect($data)->except(['tag_ids'])->all();

        foreach (['content_en', 'content_mm'] as $field) {
            if (! empty($payload[$field])) {
                $payload[$field] = Purifier::clean($payload[$field], 'richtext');
            }
        }

        return $payload;
    }

    private function applyPublishingRules(Post $post, array $data): void
    {
        $status = $post->status ?? PostStatus::Draft;

        if ($status === PostStatus::Published && ! $post->published_at) {
            $post->published_at = now();
        }

        if ($status === PostStatus::Draft) {
            $post->published_at = null;
        }

        if ($status === PostStatus::Scheduled && ! $post->published_at) {
            $post->published_at = $data['published_at'] ?? null;
        }
    }
}
