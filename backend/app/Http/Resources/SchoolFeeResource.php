<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class SchoolFeeResource extends JsonResource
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
            'fee_type_id' => $this->fee_type_id,
            'academic_year' => $this->academic_year,
            'amount' => $this->amount,
            'due_date' => $this->due_date,
            'status' => $this->status,
            'student' => new StudentResource($this->whenLoaded('student')),
            'type' => new FeeTypeResource($this->whenLoaded('type')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
