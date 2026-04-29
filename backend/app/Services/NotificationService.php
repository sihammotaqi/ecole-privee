<?php

namespace App\Services;

use App\Models\Notification;
use App\Models\User;

class NotificationService
{
    /**
     * Dispatch an internal notification to a specific user.
     */
    public function notifyUser(User $user, string $type, string $title, string $message): Notification
    {
        return Notification::create([
            'user_id' => $user->id,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'is_read' => false,
        ]);
    }

    /**
     * Dispatch an internal notification to multiple users based on role.
     */
    public function notifyRole(string $roleName, string $type, string $title, string $message): int
    {
        $users = User::role($roleName)->where('status', 'active')->get();
        $count = 0;

        foreach ($users as $user) {
            $this->notifyUser($user, $type, $title, $message);
            $count++;
        }

        return $count;
    }

    /**
     * Dispatch an internal notification to parents of a specific class.
     */
    public function notifyClassParents(int $classId, string $type, string $title, string $message): int
    {
        $students = \App\Models\Student::whereHas('enrollments', function ($q) use ($classId) {
            $q->where('class_id', $classId)->where('status', 'enrolled');
        })->with('parents.user')->get();

        $count = 0;
        $notifiedParents = [];

        foreach ($students as $student) {
            foreach ($student->parents as $parent) {
                if (!in_array($parent->id, $notifiedParents) && $parent->user) {
                    $this->notifyUser($parent->user, $type, $title, $message);
                    $notifiedParents[] = $parent->id;
                    $count++;
                }
            }
        }

        return $count;
    }
}
