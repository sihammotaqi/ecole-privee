<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class InvoiceResource extends JsonResource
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
            'invoice_number' => $this->invoice_number,
            'total_amount' => $this->total_amount,
            'paid_amount' => $this->paid_amount,
            'due_date' => $this->due_date,
            'status' => $this->status,
            'created_by' => $this->created_by,
            'student' => new StudentResource($this->whenLoaded('student')),
            'items' => InvoiceItemResource::collection($this->whenLoaded('items')),
            'creator' => new UserResource($this->whenLoaded('creator')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
