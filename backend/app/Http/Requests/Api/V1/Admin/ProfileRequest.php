<?php

namespace App\Http\Requests\Api\V1\Admin;

use Illuminate\Foundation\Http\FormRequest;

class ProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'headline_en' => ['nullable', 'string', 'max:255'],
            'headline_mm' => ['nullable', 'string', 'max:255'],
            'bio_en' => ['nullable', 'string'],
            'bio_mm' => ['nullable', 'string'],
            'phone' => ['nullable', 'string', 'max:50'],
            'location_en' => ['nullable', 'string', 'max:255'],
            'location_mm' => ['nullable', 'string', 'max:255'],
            'website_url' => ['nullable', 'url', 'max:255'],
            'avatar_path' => ['nullable', 'string', 'max:255'],
        ];
    }
}
