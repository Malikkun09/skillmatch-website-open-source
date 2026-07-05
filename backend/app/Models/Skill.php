<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Skill extends Model
{
    protected $fillable = [
        'name', 'slug', 'domain', 'description', 'is_verifiable', 'parent_skill_id',
    ];

    protected function casts(): array
    {
        return [
            'is_verifiable' => 'boolean',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Skill::class, 'parent_skill_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Skill::class, 'parent_skill_id');
    }
}
