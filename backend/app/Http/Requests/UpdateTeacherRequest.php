<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTeacherRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $teacher = $this->route('teacher'); // Should be the teacher instance or ID
        $userId = is_object($teacher) ? $teacher->user_id : \App\Models\Teacher::find($teacher)->user_id;

        return [
            // User fields
            'first_name' => 'sometimes|required|string|max:50',
            'last_name' => 'sometimes|required|string|max:50',
            'email' => 'sometimes|required|string|email|max:100|unique:users,email,' . $userId,
            'password' => 'nullable|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',

            // Teacher fields
            'employee_number' => 'sometimes|required|string|max:20|unique:teachers,employee_number,' . (is_object($teacher) ? $teacher->id : $teacher),
            'specialization' => 'nullable|string|max:100',
            'qualification' => 'nullable|string|max:150',
            'experience_years' => 'nullable|integer|min:0',
            'hire_date' => 'sometimes|required|date',
            'salary' => 'nullable|numeric|min:0',
        ];
    }
}
