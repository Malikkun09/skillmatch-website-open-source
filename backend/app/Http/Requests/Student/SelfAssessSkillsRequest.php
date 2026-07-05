<?php

namespace App\Http\Requests\Student;

use Illuminate\Foundation\Http\FormRequest;

class SelfAssessSkillsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'skills' => ['required', 'array', 'min:1'],
            'skills.*.skill_id' => ['required', 'exists:skills,id'],
            'skills.*.level' => ['required', 'integer', 'min:1', 'max:5'],
        ];
    }
}
