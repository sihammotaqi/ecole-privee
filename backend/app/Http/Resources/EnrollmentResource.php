<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EnrollmentResource extends JsonResource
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
            'student_id' => $this->student_id,
            'class_id' => $this->class_id,
            'academic_year' => $this->academic_year,
            'enrollment_date' => $this->enrollment_date,
            'status' => $this->status,
            'student' => new StudentResource($this->whenLoaded('student')),
            'academic_class' => new AcademicClassResource($this->whenLoaded('academicClass')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
