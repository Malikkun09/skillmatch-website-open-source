<?php

namespace App\Http\Requests\Student;

use Illuminate\Foundation\Http\FormRequest;

class ApplyJobRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'cover_letter' => ['nullable', 'string', 'max:2000'],
            'selected_portfolio_ids' => ['nullable', 'array'],
            'selected_portfolio_ids.*' => ['integer', 'exists:portfolio_items,id'],
        ];
    }
}
