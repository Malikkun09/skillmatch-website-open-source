<?php

namespace App\Models;

use App\Enums\CareerTargetPriority;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerTarget extends Model
{
    protected $fillable = [
        'student_profile_id', 'career_role_id', 'priority', 'set_at',
    ];

    protected function casts(): array
    {
        return [
            'priority' => CareerTargetPriority::class,
            'set_at' => 'datetime',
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
