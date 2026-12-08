<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\PublishStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LessonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'section_id' => [$this->isMethod('post') ? 'required' : 'sometimes', 'integer', 'exists:course_sections,id'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_mm' => ['nullable', 'string', 'max:255'],
            'content_en' => ['nullable', 'string'],
            'content_mm' => ['nullable', 'string'],
            'video_url' => ['nullable', 'url', 'max:500'],
            'duration_minutes' => ['nullable', 'integer', 'min:0'],
            'is_preview' => ['nullable', 'boolean'],
            'status' => ['nullable', Rule::enum(PublishStatus::class)],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
