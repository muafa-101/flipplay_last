<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            // Uses whenLoaded to conditionally include personal media collection when eager-loaded
            'media_collection' => MediaResource::collection($this->whenLoaded('mediaCollection')),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
