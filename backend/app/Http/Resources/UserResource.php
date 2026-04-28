<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @param Request $request
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'role_id' => $this->role_id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->full_name,
            'email' => $this->email,
            'phone' => $this->phone,
            'avatar' => $this->avatar_url,
            'status' => $this->status,
            'email_verified_at' => $this->email_verified_at,
            'last_login_at' => $this->last_login_at,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,

            // Relationships
            'role' => $this->when($this->relationLoaded('role'), function () {
                $roleData = [
                    'id' => $this->role->id,
                    'name' => $this->role->name,
                    'display_name' => $this->role->display_name,
                    'description' => $this->role->description,
                    'color' => $this->role->color,
                ];

                if ($this->role->relationLoaded('permissions')) {
                    $roleData['permissions'] = $this->role->permissions->map(function ($permission) {
                        return [
                            'id' => $permission->id,
                            'name' => $permission->name,
                            'display_name' => $permission->display_name,
                        ];
                    });
                }

                return $roleData;
            }),

            'permissions' => $this->when($this->relationLoaded('role') && $this->role->relationLoaded('permissions'), function () {
                return $this->role->permissions->map(function ($permission) {
                    return [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'display_name' => $permission->display_name,
                        'module' => $permission->module,
                        'action' => $permission->action,
                        'resource' => $permission->resource,
                        'icon' => $permission->icon,
                    ];
                });
            }),

            // Role-specific data
            'student' => $this->when($this->relationLoaded('student'), function () {
                return $this->student ? [
                    'id' => $this->student->id,
                    'student_number' => $this->student->student_number,
                    'birth_date' => $this->student->birth_date,
                    'gender' => $this->student->gender,
                    'enrollment_date' => $this->student->enrollment_date,
                ] : null;
            }),

            'teacher' => $this->when($this->relationLoaded('teacher'), function () {
                return $this->teacher ? [
                    'id' => $this->teacher->id,
                    'employee_number' => $this->teacher->employee_number,
                    'specialization' => $this->teacher->specialization,
                    'qualification' => $this->teacher->qualification,
                    'experience_years' => $this->teacher->experience_years,
                    'hire_date' => $this->teacher->hire_date,
                ] : null;
            }),

            'parent' => $this->when($this->relationLoaded('parent'), function () {
                return $this->parent ? [
                    'id' => $this->parent->id,
                    'profession' => $this->parent->profession,
                    'employer' => $this->parent->employer,
                    'work_phone' => $this->parent->work_phone,
                ] : null;
            }),

            // Computed properties
            'is_active' => $this->isActive(),
            'is_admin' => $this->isAdmin(),
            'is_director' => $this->isDirector(),
            'is_teacher' => $this->isTeacher(),
            'is_student' => $this->isStudent(),
            'is_parent' => $this->isParent(),
            'is_accountant' => $this->isAccountant(),
            'dashboard_route' => $this->getDashboardRoute(),
        ];
    }
}
