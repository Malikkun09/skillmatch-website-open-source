<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MatchExplanation extends Model
{
    protected $fillable = [
        'student_profile_id', 'job_posting_id', 'career_role_id',
        'match_percentage', 'breakdown', 'recommendation_text', 'calculated_at',
    ];

    protected function casts(): array
    {
        return [
            'breakdown' => 'array',
            'calculated_at' => 'datetime',
        ];
    }

    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function jobPosting(): BelongsTo
    {
        return $this->belongsTo(JobPosting::class);
    }

    public function careerRole(): BelongsTo
    {
        return $this->belongsTo(CareerRole::class);
    }
}
