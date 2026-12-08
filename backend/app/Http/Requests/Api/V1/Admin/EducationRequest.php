<?php

namespace App\Http\Requests\Api\V1\Admin;

use Illuminate\Foundation\Http\FormRequest;

class EducationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'degree_en' => ['required', 'string', 'max:255'],
            'degree_mm' => ['nullable', 'string', 'max:255'],
            'institution' => ['required', 'string', 'max:255'],
            'institution_url' => ['nullable', 'url', 'max:255'],
            'location_en' => ['nullable', 'string', 'max:255'],
            'location_mm' => ['nullable', 'string', 'max:255'],
            'start_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'end_year' => ['nullable', 'integer', 'min:1900', 'max:2100', 'gte:start_year'],
            'description_en' => ['nullable', 'string'],
            'description_mm' => ['nullable', 'string'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
