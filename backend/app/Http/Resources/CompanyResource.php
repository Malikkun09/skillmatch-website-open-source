<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CompanyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'industry' => $this->industry,
            'size' => $this->size,
            'city' => $this->city,
            'province' => $this->province,
            'logo_url' => $this->logo_url,
            'description' => $this->description,
            'is_verified' => $this->is_verified,
        ];
    }
}
