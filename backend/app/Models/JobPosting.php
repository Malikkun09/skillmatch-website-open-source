<?php

namespace App\Models;

use App\Enums\JobPostingStatus;
use App\Enums\JobPostingType;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobPosting extends Model
{
    protected $fillable = [
        'company_id', 'title', 'type', 'description', 'requirements_text',
        'city', 'province', 'salary_min', 'salary_max', 'is_remote',
        'deadline', 'status',
    ];

    protected function casts(): array
    {
        return [
            'type' => JobPostingType::class,
            'status' => JobPostingStatus::class,
            'is_remote' => 'boolean',
            'deadline' => 'date',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function skillRequirements(): HasMany
    {
        return $this->hasMany(JobSkillRequirement::class);
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class);
    }

    public function scopeActive($query)
    {
        return $query->where('status', JobPostingStatus::Active)
            ->where(function ($q) {
                $q->whereNull('deadline')->orWhere('deadline', '>=', now()->toDateString());
            });
    }
}
