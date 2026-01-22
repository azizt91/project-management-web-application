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
            'avatar_path' => $this->avatar_path,
            'initials' => $this->initials,
            'role' => $this->whenPivotLoaded('workspace_members', function () {
                return $this->pivot->role;
            }),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
