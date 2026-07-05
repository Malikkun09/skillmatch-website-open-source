<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'school_id' => $this->school_id,
            'school' => $this->whenLoaded('school', fn () => [
                'id' => $this->school->id,
                'name' => $this->school->name,
            ]),
            'jurusan' => $this->jurusan,
            'kelas' => $this->kelas,
            'graduation_year' => $this->graduation_year,
            'city' => $this->city,
            'province' => $this->province,
            'bio' => $this->bio,
            'onboarding_step' => $this->onboarding_step,
            'profile_completeness' => $this->profile_completeness,
        ];
    }
}
