<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CareerRoleResource;
use App\Http\Resources\SkillResource;
use App\Http\Traits\ApiResponse;
use App\Models\CareerRole;
use App\Models\Skill;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    use ApiResponse;

    public function skills(Request $request): JsonResponse
    {
        $query = Skill::query();

        if ($request->filled('domain')) {
            $query->where('domain', $request->domain);
        }

        $skills = $query->orderBy('domain')->orderBy('name')->get();

        return $this->success(SkillResource::collection($skills));
    }

    public function careerRoles(Request $request): JsonResponse
    {
        $query = CareerRole::where('is_active', true);

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        $roles = $query->with('skillRequirements.skill')->orderBy('name')->get();

        return $this->success(CareerRoleResource::collection($roles));
    }

    public function careerRoleShow(CareerRole $careerRole): JsonResponse
    {
        $careerRole->load('skillRequirements.skill');

        return $this->success(new CareerRoleResource($careerRole));
    }
}
