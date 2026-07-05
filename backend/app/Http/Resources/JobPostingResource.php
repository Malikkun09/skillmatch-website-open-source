<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class JobPostingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'type' => $this->type,
            'description' => $this->description,
            'requirements_text' => $this->requirements_text,
            'city' => $this->city,
            'province' => $this->province,
            'salary_min' => $this->salary_min,
            'salary_max' => $this->salary_max,
            'is_remote' => $this->is_remote,
            'deadline' => $this->deadline?->toDateString(),
            'status' => $this->status,
            'company' => new CompanyResource($this->whenLoaded('company')),
            'skill_requirements' => $this->whenLoaded('skillRequirements', fn () => $this->skillRequirements->map(fn ($req) => [
                'skill_id' => $req->skill_id,
                'skill' => $req->relationLoaded('skill') ? $req->skill->name : null,
                'min_level' => $req->min_level,
                'weight' => $req->weight,
                'is_critical' => $req->is_critical,
            ])),
            'match' => $this->when(isset($this->match_data), $this->match_data),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
