<?php

namespace App\Http\Middleware;

use App\Enums\UserRole;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! $user->role) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized.',
            ], 403);
        }

        $allowed = collect($roles)->map(fn ($r) => $r instanceof UserRole ? $r->value : $r);

        if (! $allowed->contains($user->role->slug)) {
            return response()->json([
                'success' => false,
                'message' => 'Akses ditolak untuk role ini.',
            ], 403);
        }

        return $next($request);
    }
}
