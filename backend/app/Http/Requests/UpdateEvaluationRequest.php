<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateEvaluationRequest extends FormRequest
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
            'class_id' => 'sometimes|required|exists:academic_classes,id',
            'subject_id' => 'sometimes|required|exists:subjects,id',
            'teacher_id' => 'sometimes|required|exists:teachers,id',
            'evaluation_type_id' => 'sometimes|required|exists:evaluation_types,id',
            'title' => 'sometimes|required|string|max:150',
            'description' => 'nullable|string',
            'date' => 'sometimes|required|date',
            'max_points' => 'sometimes|required|numeric|min:0',
            'weight' => 'sometimes|required|numeric|min:0|max:100',
            'status' => 'nullable|in:pending,published,cancelled',
        ];
    }
}
