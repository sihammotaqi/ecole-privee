<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentResource extends JsonResource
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
            'user_id' => $this->user_id,
            'student_number' => $this->student_number,
            'birth_date' => $this->birth_date,
            'birth_place' => $this->birth_place,
            'gender' => $this->gender,
            'address' => $this->address,
            'medical_info' => $this->medical_info,
            'enrollment_date' => $this->enrollment_date,
            'previous_school' => $this->previous_school,
            'user' => new UserResource($this->whenLoaded('user')),
            'parents' => SchoolParentResource::collection($this->whenLoaded('parents')),
            'enrollments' => EnrollmentResource::collection($this->whenLoaded('enrollments')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
