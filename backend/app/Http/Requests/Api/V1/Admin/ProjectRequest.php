<?php

namespace App\Http\Requests\Api\V1\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProjectRequest extends FormRequest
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
            'summary_en' => ['nullable', 'string', 'max:500'],
            'summary_mm' => ['nullable', 'string', 'max:500'],
            'description_en' => ['nullable', 'string'],
            'description_mm' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:255'],
            'live_url' => ['nullable', 'url', 'max:255'],
            'repo_url' => ['nullable', 'url', 'max:255'],
            'start_date' => ['nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'is_featured' => ['nullable', 'boolean'],
            'status' => ['nullable', Rule::in(['draft', 'published'])],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'technology_ids' => ['nullable', 'array'],
            'technology_ids.*' => ['integer', 'exists:technologies,id'],
            'skill_ids' => ['nullable', 'array'],
            'skill_ids.*' => ['integer', 'exists:skills,id'],
            'media' => ['nullable', 'array'],
            'media.*.media_id' => ['required', 'integer', 'exists:media,id'],
            'media.*.type' => ['nullable', Rule::in(['image', 'video'])],
            'media.*.sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
