<?php

namespace App\Http\Controllers\Concerns;

use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;

trait ResolvesStudentProfile
{
    protected function studentProfileOrFail(User $user): StudentProfile|JsonResponse
    {
        $profile = $user->studentProfile;

        if (! $profile) {
            return response()->json([
                'success' => false,
                'message' => 'Profil siswa belum tersedia.',
            ], 404);
        }

        return $profile;
    }
}
