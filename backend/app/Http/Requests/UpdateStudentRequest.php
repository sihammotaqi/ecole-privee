<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateStudentRequest extends FormRequest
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
        $student = $this->route('student'); // Should be the student instance or ID
        $userId = is_object($student) ? $student->user_id : \App\Models\Student::find($student)->user_id;

        return [
            // User fields
            'first_name' => 'sometimes|required|string|max:50',
            'last_name' => 'sometimes|required|string|max:50',
            'email' => 'sometimes|required|string|email|max:100|unique:users,email,' . $userId,
            'password' => 'nullable|string|min:8|confirmed',
            'phone' => 'nullable|string|max:20',

            // Student fields
            'student_number' => 'sometimes|required|string|max:20|unique:students,student_number,' . (is_object($student) ? $student->id : $student),
            'birth_date' => 'sometimes|required|date',
            'birth_place' => 'nullable|string|max:100',
            'gender' => 'sometimes|required|in:male,female',
            'address' => 'nullable|string',
            'medical_info' => 'nullable|string',
            'enrollment_date' => 'sometimes|required|date',
            'previous_school' => 'nullable|string|max:150',
        ];
    }
}
