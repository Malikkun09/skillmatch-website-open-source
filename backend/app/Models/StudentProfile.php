<?php

namespace App\Models;

use App\Enums\CareerTargetPriority;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class StudentProfile extends Model
{
    protected $fillable = [
        'user_id', 'school_id', 'jurusan', 'kelas', 'graduation_year',
        'city', 'province', 'bio', 'onboarding_step', 'profile_completeness',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function school(): BelongsTo
    {
        return $this->belongsTo(School::class);
    }

    public function skills(): HasMany
    {
        return $this->hasMany(StudentSkill::class);
    }

    public function careerTargets(): HasMany
    {
        return $this->hasMany(CareerTarget::class);
    }

    public function primaryCareerTarget(): ?CareerTarget
    {
        return $this->careerTargets()
            ->where('priority', CareerTargetPriority::Primary->value)
            ->with('careerRole')
            ->first();
    }

    public function portfolioItems(): HasMany
    {
        return $this->hasMany(PortfolioItem::class);
    }

    public function quizAttempts(): HasMany
    {
        return $this->hasMany(QuizAttempt::class);
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function learningRoadmaps(): HasMany
    {
        return $this->hasMany(LearningRoadmap::class);
    }

    public function activeRoadmap(): ?LearningRoadmap
    {
        return $this->learningRoadmaps()
            ->where('status', 'active')
            ->latest()
            ->first();
    }

    public function getSkillScore(int $skillId): int
    {
        return (int) ($this->skills()->where('skill_id', $skillId)->value('final_score') ?? 0);
    }
}
