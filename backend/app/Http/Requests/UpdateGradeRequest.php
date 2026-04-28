<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateGradeRequest extends FormRequest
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
        return [
            'evaluation_id' => 'sometimes|required|exists:evaluations,id',
            'student_id' => 'sometimes|required|exists:students,id',
            'points_obtained' => 'sometimes|required|numeric|min:0',
            'comments' => 'nullable|string',
            'status' => 'nullable|in:graded,absent,excused',
        ];
    }
}
