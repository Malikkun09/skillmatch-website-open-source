<?php

namespace App\Services\Portfolio;

use App\Enums\PortfolioItemType;
use App\Models\PortfolioItem;
use App\Models\StudentProfile;
use App\Services\Profile\ProfileCompletenessService;
use App\Services\Skills\SkillScoringService;

class PortfolioService
{
    public function __construct(
        private readonly SkillScoringService $skillScoring,
        private readonly ProfileCompletenessService $profileCompleteness,
    ) {}

    public function create(StudentProfile $profile, array $data): PortfolioItem
    {
        $item = $profile->portfolioItems()->create([
            ...$data,
            'evidence_score' => $this->calculateEvidenceScore($data),
        ]);

        $this->skillScoring->recalculateFromPortfolio($profile);
        $this->profileCompleteness->calculate($profile);

        return $item->fresh();
    }

    public function update(PortfolioItem $item, array $data): PortfolioItem
    {
        $merged = array_merge($item->toArray(), $data);
        $data['evidence_score'] = $this->calculateEvidenceScore($merged);

        $item->update($data);

        $this->skillScoring->recalculateFromPortfolio($item->studentProfile);
        $this->profileCompleteness->calculate($item->studentProfile);

        return $item->fresh();
    }

    public function reorder(StudentProfile $profile, array $orderedIds): void
    {
        foreach ($orderedIds as $index => $id) {
            $profile->portfolioItems()->where('id', $id)->update(['sort_order' => $index]);
        }
    }

    private function calculateEvidenceScore(array $data): int
    {
        $type = $data['type'] ?? null;
        $typeValue = $type instanceof PortfolioItemType ? $type->value : $type;

        $score = match ($typeValue) {
            'project' => ($data['external_url'] ?? null) ? 15 : 3,
            'certificate' => 10,
            'experience' => 15,
            default => 0,
        };

        if (! empty($data['file_url'])) {
            $score += 5;
        }

        return min(100, $score);
    }
}
