<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ApplicationResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'match_score' => $this->match_score,
            'match_explanation' => $this->match_explanation,
            'cover_letter' => $this->cover_letter,
            'selected_portfolio_ids' => $this->selected_portfolio_ids,
            'status' => $this->status,
            'applied_at' => $this->applied_at?->toIso8601String(),
            'job' => new JobPostingResource($this->whenLoaded('jobPosting')),
            'student' => $this->whenLoaded('studentProfile', fn () => [
                'id' => $this->studentProfile->id,
                'name' => $this->studentProfile->user?->name,
                'jurusan' => $this->studentProfile->jurusan,
                'city' => $this->studentProfile->city,
            ]),
            'status_logs' => $this->whenLoaded('statusLogs', fn () => $this->statusLogs->map(fn ($log) => [
                'status' => $log->status,
                'note' => $log->note,
                'created_at' => $log->created_at?->toIso8601String(),
            ])),
        ];
    }
}
