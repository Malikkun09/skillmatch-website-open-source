<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CareerRoleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'category' => $this->category,
            'entry_level' => $this->entry_level,
            'avg_salary_range' => $this->avg_salary_range,
            'related_jurusan' => $this->related_jurusan,
            'skill_requirements' => $this->whenLoaded('skillRequirements', fn () => $this->skillRequirements->map(fn ($req) => [
                'skill_id' => $req->skill_id,
                'skill' => $req->relationLoaded('skill') ? $req->skill->name : null,
                'required_level' => $req->required_level,
                'weight' => $req->weight,
                'is_critical' => $req->is_critical,
            ])),
        ];
    }
}
