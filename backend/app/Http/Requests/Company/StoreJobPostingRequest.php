<?php

namespace App\Http\Requests\Company;

use App\Enums\JobPostingStatus;
use App\Enums\JobPostingType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreJobPostingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'type' => ['required', Rule::enum(JobPostingType::class)],
            'description' => ['required', 'string'],
            'requirements_text' => ['nullable', 'string'],
            'city' => ['nullable', 'string', 'max:100'],
            'province' => ['nullable', 'string', 'max:100'],
            'salary_min' => ['nullable', 'integer', 'min:0'],
            'salary_max' => ['nullable', 'integer', 'gte:salary_min'],
            'is_remote' => ['boolean'],
            'deadline' => ['nullable', 'date', 'after:today'],
            'status' => ['nullable', Rule::enum(JobPostingStatus::class)],
            'skills' => ['nullable', 'array'],
            'skills.*.skill_id' => ['required', 'exists:skills,id'],
            'skills.*.min_level' => ['required', 'integer', 'min:1', 'max:5'],
            'skills.*.weight' => ['nullable', 'integer', 'min:1', 'max:10'],
            'skills.*.is_critical' => ['boolean'],
        ];
    }
}
