<?php

namespace App\Models;

use App\Enums\PortfolioItemType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PortfolioItem extends Model
{
    protected $fillable = [
        'student_profile_id', 'type', 'title', 'description', 'tech_stack',
        'external_url', 'file_url', 'start_date', 'end_date', 'is_featured',
        'sort_order', 'skills_tagged', 'evidence_score',
    ];

    protected function casts(): array
    {
        return [
            'type' => PortfolioItemType::class,
            'tech_stack' => 'array',
            'skills_tagged' => 'array',
            'is_featured' => 'boolean',
            'start_date' => 'date',
            'end_date' => 'date',
        ];
    }

    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }
}
