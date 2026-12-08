<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\PostStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title_en' => ['required', 'string', 'max:255'],
            'title_mm' => ['nullable', 'string', 'max:255'],
            'category_id' => ['nullable', 'integer', 'exists:blog_categories,id'],
            'tag_ids' => ['nullable', 'array'],
            'tag_ids.*' => ['integer', 'exists:tags,id'],
            'excerpt_en' => ['nullable', 'string', 'max:500'],
            'excerpt_mm' => ['nullable', 'string', 'max:500'],
            'content_en' => ['nullable', 'string'],
            'content_mm' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'seo_title_en' => ['nullable', 'string', 'max:255'],
            'seo_title_mm' => ['nullable', 'string', 'max:255'],
            'seo_description_en' => ['nullable', 'string', 'max:500'],
            'seo_description_mm' => ['nullable', 'string', 'max:500'],
            'status' => ['nullable', Rule::enum(PostStatus::class)],
            'published_at' => ['nullable', 'date', 'required_if:status,scheduled'],
        ];
    }
}
