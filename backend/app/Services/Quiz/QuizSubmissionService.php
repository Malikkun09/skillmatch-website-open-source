<?php

namespace App\Services\Quiz;

use App\Models\QuizAttempt;
use App\Models\QuizCategory;
use App\Models\StudentProfile;
use App\Services\Skills\SkillScoringService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class QuizSubmissionService
{
    public function __construct(
        private readonly SkillScoringService $skillScoring,
    ) {}

    public function submit(StudentProfile $profile, QuizCategory $category, array $answers, ?int $durationSeconds = null): QuizAttempt
    {
        $category->loadMissing('questions.skill');

        if ($category->questions->isEmpty()) {
            throw ValidationException::withMessages([
                'quiz' => ['Quiz belum memiliki soal.'],
            ]);
        }

        return DB::transaction(function () use ($profile, $category, $answers, $durationSeconds) {
            $correct = 0;
            $total = $category->questions->count();
            $skillScores = [];

            foreach ($category->questions as $question) {
                $userAnswer = $answers[(string) $question->id] ?? $answers[$question->id] ?? null;

                if ($userAnswer === $question->correct_answer) {
                    $correct++;
                }

                if ($question->skill_id) {
                    $skillScores[$question->skill_id]['correct'] = ($skillScores[$question->skill_id]['correct'] ?? 0)
                        + ($userAnswer === $question->correct_answer ? 1 : 0);
                    $skillScores[$question->skill_id]['total'] = ($skillScores[$question->skill_id]['total'] ?? 0) + 1;
                }
            }

            $score = (int) round(($correct / $total) * 100);

            $attempt = QuizAttempt::create([
                'student_profile_id' => $profile->id,
                'quiz_category_id' => $category->id,
                'score' => $score,
                'answers' => $answers,
                'duration_seconds' => $durationSeconds,
                'completed_at' => now(),
            ]);

            foreach ($skillScores as $skillId => $data) {
                $skillQuizScore = (int) round(($data['correct'] / $data['total']) * 100);
                $skill = $category->questions->firstWhere('skill_id', $skillId)?->skill;

                if ($skill) {
                    $this->skillScoring->applyQuizScore($profile, $skill, $skillQuizScore);
                }
            }

            return $attempt->load('quizCategory');
        });
    }
}
