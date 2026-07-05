<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Http\Traits\ApiResponse;
use App\Models\Company;
use App\Models\Role;
use App\Models\SchoolAdminProfile;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    use ApiResponse;

    public function register(RegisterRequest $request): JsonResponse
    {
        $role = Role::where('slug', $request->role)->firstOrFail();

        $user = DB::transaction(function () use ($request, $role) {
            $user = User::create([
                'role_id' => $role->id,
                'name' => $request->name,
                'email' => $request->email,
                'phone' => $request->phone,
                'username' => $request->username,
                'password' => $request->password,
            ]);

            if ($role->slug === UserRole::Student->value) {
                StudentProfile::create([
                    'user_id' => $user->id,
                    'school_id' => $request->school_id,
                    'jurusan' => $request->jurusan,
                ]);
            }

            if ($role->slug === UserRole::Company->value) {
                Company::create([
                    'user_id' => $user->id,
                    'name' => $request->company_name,
                ]);
            }

            if ($role->slug === UserRole::SchoolAdmin->value && $request->school_id) {
                SchoolAdminProfile::create([
                    'user_id' => $user->id,
                    'school_id' => $request->school_id,
                ]);
            }

            return $user;
        });

        $token = $user->createToken($request->input('device_name', 'skillmatch-api'))->plainTextToken;

        $user->load(['role', 'studentProfile', 'company']);

        return $this->created([
            'user' => new UserResource($user),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Registrasi berhasil');
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password salah.'],
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['Akun dinonaktifkan.'],
            ]);
        }

        $token = $user->createToken($request->input('device_name', 'skillmatch-api'))->plainTextToken;

        $user->load(['role', 'studentProfile', 'company']);

        return $this->success([
            'user' => new UserResource($user),
            'token' => $token,
            'token_type' => 'Bearer',
        ], 'Login berhasil');
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return $this->success(message: 'Logout berhasil');
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load(['role', 'studentProfile.school', 'company', 'schoolAdminProfile']);

        return $this->success(new UserResource($user));
    }
}
