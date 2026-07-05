<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RoleSkillRequirement extends Model
{
    protected $fillable = [
        'career_role_id', 'skill_id', 'required_level', 'weight', 'is_critical',
    ];

    protected function casts(): array
    {
        return [
            'is_critical' => 'boolean',
        ];
    }

    public function careerRole(): BelongsTo
    {
        return $this->belongsTo(CareerRole::class);
    }

    public function skill(): BelongsTo
    {
        return $this->belongsTo(Skill::class);
    }

    public function requiredScore(): int
    {
        return $this->required_level * 20;
    }
}
