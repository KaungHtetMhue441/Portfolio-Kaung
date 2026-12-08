<?php

namespace App\Http\Requests\Api\V1\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CourseSectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'course_id' => [$this->isMethod('post') ? 'required' : 'sometimes', 'integer', 'exists:courses,id'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_mm' => ['nullable', 'string', 'max:255'],
            'description_en' => ['nullable', 'string'],
            'description_mm' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
