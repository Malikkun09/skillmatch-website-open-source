<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LearningRoadmapResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'generated_by' => $this->generated_by,
            'milestones' => $this->milestones,
            'career_role' => $this->whenLoaded('careerRole', fn () => [
                'id' => $this->careerRole->id,
                'name' => $this->careerRole->name,
            ]),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
