<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentSkillResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'skill' => new SkillResource($this->whenLoaded('skill')),
            'quiz_score' => $this->quiz_score,
            'project_score' => $this->project_score,
            'experience_score' => $this->experience_score,
            'self_score' => $this->self_score,
            'final_score' => $this->final_score,
            'level' => $this->level,
            'evidence_count' => $this->evidence_count,
            'verified_at' => $this->verified_at?->toIso8601String(),
        ];
    }
}
