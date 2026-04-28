<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GradeResource extends JsonResource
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
            'evaluation_id' => $this->evaluation_id,
            'student_id' => $this->student_id,
            'score' => $this->score,
            'comment' => $this->comment,
            'graded_by' => $this->graded_by,
            'graded_at' => $this->graded_at,
            'evaluation' => new EvaluationResource($this->whenLoaded('evaluation')),
            'student' => new StudentResource($this->whenLoaded('student')),
            'grader' => new UserResource($this->whenLoaded('grader')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
