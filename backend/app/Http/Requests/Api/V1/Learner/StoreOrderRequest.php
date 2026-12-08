<?php

namespace App\Http\Requests\Api\V1\Learner;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'course_id' => ['required', 'integer', 'exists:courses,id'],
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
