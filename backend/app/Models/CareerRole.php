<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CareerRole extends Model
{
    protected $fillable = [
        'name', 'slug', 'description', 'category', 'entry_level',
        'avg_salary_range', 'related_jurusan', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'entry_level' => 'boolean',
            'related_jurusan' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function skillRequirements(): HasMany
    {
        return $this->hasMany(RoleSkillRequirement::class);
    }

    public function careerTargets(): HasMany
    {
        return $this->hasMany(CareerTarget::class);
    }
}
