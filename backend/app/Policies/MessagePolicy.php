<?php

namespace App\Policies;

use App\Models\Message;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class MessagePolicy
{
    use HandlesAuthorization;

    public function viewAny(User $user)
    {
        return true; // Any authenticated user can view their message list
    }

    public function view(User $user, Message $message)
    {
        // User must be sender or receiver
        return $user->id === $message->sender_id || $user->id === $message->receiver_id;
    }

    public function create(User $user)
    {
        return true; // Any authenticated user can send a message
    }

    public function update(User $user, Message $message)
    {
        return false; // Messages shouldn't be editable
    }

    public function delete(User $user, Message $message)
    {
        // Only sender can delete, or admin
        if ($user->hasPermissionTo('messages.delete')) {
            return true;
        }
        return $user->id === $message->sender_id;
    }
}
