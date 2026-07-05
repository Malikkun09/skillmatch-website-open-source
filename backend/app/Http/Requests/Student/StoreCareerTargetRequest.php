<?php

namespace App\Http\Requests\Student;

use App\Enums\CareerTargetPriority;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCareerTargetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'career_role_id' => ['required', 'exists:career_roles,id'],
            'priority' => ['required', Rule::enum(CareerTargetPriority::class)],
        ];
    }
}
