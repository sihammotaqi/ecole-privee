<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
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
            'notification_type_id' => $this->notification_type_id,
            'title' => $this->title,
            'content' => $this->content,
            'is_read' => $this->is_read,
            'read_at' => $this->read_at,
            'user' => new UserResource($this->whenLoaded('user')),
            'type' => new NotificationTypeResource($this->whenLoaded('type')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
