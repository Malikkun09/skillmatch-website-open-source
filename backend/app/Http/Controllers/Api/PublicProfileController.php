<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PortfolioItemResource;
use App\Http\Resources\StudentSkillResource;
use App\Http\Traits\ApiResponse;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class PublicProfileController extends Controller
{
    use ApiResponse;

    public function show(string $username): JsonResponse
    {
        $user = User::where('username', $username)
            ->where('is_active', true)
            ->with(['studentProfile.portfolioItems', 'studentProfile.skills.skill'])
            ->firstOrFail();

        $profile = $user->studentProfile;

        if (! $profile) {
            return $this->error('Profil tidak ditemukan.', 404);
        }

        return $this->success([
            'name' => $user->name,
            'username' => $user->username,
            'avatar_url' => $user->avatar_url,
            'bio' => $profile->bio,
            'jurusan' => $profile->jurusan,
            'city' => $profile->city,
            'skills' => StudentSkillResource::collection(
                $profile->skills->sortByDesc('final_score')->take(10)
            ),
            'portfolio' => PortfolioItemResource::collection(
                $profile->portfolioItems->where('is_featured', true)->values()
            ),
        ]);
    }
}
