<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BusResource extends JsonResource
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
            'bus_number' => $this->bus_number,
            'license_plate' => $this->license_plate,
            'capacity' => $this->capacity,
            'status' => $this->status,
            'assignments_count' => $this->whenCounted('assignments'),
            'enrollments_count' => $this->whenCounted('enrollments'),
            'last_location' => $this->when($this->relationLoaded('locations'), function () {
                return $this->locations()->latest('recorded_at')->first();
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
