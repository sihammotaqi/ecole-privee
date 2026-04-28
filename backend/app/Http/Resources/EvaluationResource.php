<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EvaluationResource extends JsonResource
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
            'class_id' => $this->class_id,
            'subject_id' => $this->subject_id,
            'teacher_id' => $this->teacher_id,
            'evaluation_type_id' => $this->evaluation_type_id,
            'title' => $this->title,
            'description' => $this->description,
            'max_score' => $this->max_score,
            'evaluation_date' => $this->evaluation_date,
            'academic_year' => $this->academic_year,
            'academic_class' => new AcademicClassResource($this->whenLoaded('academicClass')),
            'subject' => new SubjectResource($this->whenLoaded('subject')),
            'teacher' => new TeacherResource($this->whenLoaded('teacher')),
            'type' => new EvaluationTypeResource($this->whenLoaded('type')),
            'grades_count' => $this->whenCounted('grades'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
