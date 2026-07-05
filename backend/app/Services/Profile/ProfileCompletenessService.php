<?php

namespace App\Services\Profile;

use App\Models\StudentProfile;

class ProfileCompletenessService
{
    public function calculate(StudentProfile $profile): int
    {
        $profile->loadMissing(['user', 'careerTargets', 'skills', 'portfolioItems']);

        $checks = [
            ! empty($profile->user?->name) => 10,
            ! empty($profile->jurusan) => 15,
            ! empty($profile->city) => 10,
            ! empty($profile->bio) => 10,
            $profile->careerTargets()->exists() => 20,
            $profile->skills()->where('final_score', '>', 0)->exists() => 15,
            $profile->portfolioItems()->exists() => 20,
        ];

        $score = 0;
        foreach ($checks as $passed => $points) {
            if ($passed) {
                $score += $points;
            }
        }

        $score = min(100, $score);
        $profile->update(['profile_completeness' => $score]);

        return $score;
    }
}
