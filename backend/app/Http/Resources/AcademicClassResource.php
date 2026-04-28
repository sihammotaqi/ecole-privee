<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AcademicClassResource extends JsonResource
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
            'level_id' => $this->level_id,
            'name' => $this->name,
            'code' => $this->code,
            'capacity' => $this->capacity,
            'room_number' => $this->room_number,
            'academic_year' => $this->academic_year,
            'status' => $this->status,
            'level' => new LevelResource($this->whenLoaded('level')),
            'subjects' => SubjectResource::collection($this->whenLoaded('subjects')),
            'teachers' => TeacherResource::collection($this->whenLoaded('teachers')),
            'enrollments_count' => $this->whenCounted('enrollments'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
