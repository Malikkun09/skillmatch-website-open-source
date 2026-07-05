<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentSkill extends Model
{
    protected $fillable = [
        'student_profile_id', 'skill_id', 'quiz_score', 'project_score',
        'experience_score', 'self_score', 'final_score', 'level',
        'evidence_count', 'last_evidence_at', 'verified_by', 'verified_at',
    ];

    protected function casts(): array
    {
        return [
            'last_evidence_at' => 'datetime',
            'verified_at' => 'datetime',
        ];
    }

    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function skill(): BelongsTo
    {
        return $this->belongsTo(Skill::class);
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
