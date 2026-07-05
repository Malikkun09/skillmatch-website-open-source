<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PortfolioItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'title' => $this->title,
            'description' => $this->description,
            'tech_stack' => $this->tech_stack,
            'external_url' => $this->external_url,
            'file_url' => $this->file_url,
            'start_date' => $this->start_date?->toDateString(),
            'end_date' => $this->end_date?->toDateString(),
            'is_featured' => $this->is_featured,
            'sort_order' => $this->sort_order,
            'skills_tagged' => $this->skills_tagged,
            'evidence_score' => $this->evidence_score,
        ];
    }
}
