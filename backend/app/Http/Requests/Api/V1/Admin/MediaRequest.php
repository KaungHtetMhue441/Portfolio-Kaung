<?php

namespace App\Http\Requests\Api\V1\Admin;

use Illuminate\Foundation\Http\FormRequest;

class MediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
            'collection' => ['nullable', 'string', 'max:100'],
            'alt_en' => ['nullable', 'string', 'max:255'],
            'alt_mm' => ['nullable', 'string', 'max:255'],
        ];
    }
}
