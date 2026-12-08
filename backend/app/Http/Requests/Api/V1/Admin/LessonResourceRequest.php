<?php

namespace App\Http\Requests\Api\V1\Admin;

use App\Enums\ResourceType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LessonResourceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $isCreate = $this->isMethod('post');

        return [
            'lesson_id' => [$isCreate ? 'required' : 'sometimes', 'integer', 'exists:lessons,id'],
            'title' => [$isCreate ? 'required' : 'sometimes', 'string', 'max:255'],
            'type' => [$isCreate ? 'required' : 'sometimes', Rule::enum(ResourceType::class)],
            'file' => [
                $isCreate && $this->input('type') !== 'link' ? 'required' : 'nullable',
                'file',
                'mimes:pdf,zip,doc,docx,ppt,pptx,xls,xlsx,txt,rar,7z',
                'max:20480',
            ],
            'external_url' => [
                'nullable', 'url', 'max:500',
                Rule::requiredIf($this->input('type') === 'link'),
            ],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }
}
