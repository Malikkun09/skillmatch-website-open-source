<?php

namespace App\Services\Matching;

readonly class MatchResult
{
    /**
     * @param  array<string, mixed>  $breakdown
     */
    public function __construct(
        public int $percentage,
        public array $breakdown,
        public string $recommendation,
        public bool $canApply,
        public bool $isRecommended,
    ) {}

    public function toArray(): array
    {
        return [
            'match_percentage' => $this->percentage,
            'breakdown' => $this->breakdown,
            'recommendation' => $this->recommendation,
            'can_apply' => $this->canApply,
            'is_recommended' => $this->isRecommended,
        ];
    }
}
