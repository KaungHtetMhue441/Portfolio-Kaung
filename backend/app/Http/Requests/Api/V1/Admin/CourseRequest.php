<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\CourseLevel;
use App\Enums\CourseStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category_id' => ['nullable', 'integer', 'exists:course_categories,id'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_mm' => ['nullable', 'string', 'max:255'],
            'description_en' => ['nullable', 'string'],
            'description_mm' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'string', 'max:255'],
            'price' => ['nullable', 'integer', 'min:0'],
            'currency' => ['nullable', Rule::in(['MMK'])],
            'level' => ['nullable', Rule::enum(CourseLevel::class)],
            'status' => ['nullable', Rule::enum(CourseStatus::class)],
            'is_featured' => ['nullable', 'boolean'],
        ];
    }
}
