<?php

namespace App\Models;

use App\Enums\RoadmapStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LearningRoadmap extends Model
{
    protected $fillable = [
        'student_profile_id', 'career_role_id', 'milestones', 'status',
        'generated_by', 'skill_snapshot_hash',
    ];

    protected function casts(): array
    {
        return [
            'milestones' => 'array',
            'status' => RoadmapStatus::class,
        ];
    }

    public function studentProfile(): BelongsTo
    {
        return $this->belongsTo(StudentProfile::class);
    }

    public function careerRole(): BelongsTo
    {
        return $this->belongsTo(CareerRole::class);
    }
}
