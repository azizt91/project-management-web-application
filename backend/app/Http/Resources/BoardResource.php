<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BoardResource extends JsonResource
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
            'project_id' => $this->project?->uuid,
            'name' => $this->name,
            'description' => $this->description,
            'is_default' => $this->is_default,
            'position' => $this->position,
            'columns' => ColumnResource::collection($this->whenLoaded('columns')),
            'columns_count' => $this->whenCounted('columns'),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
