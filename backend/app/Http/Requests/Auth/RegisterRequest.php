<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     *
     * @return bool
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
            'role_id' => ['required', 'integer', 'exists:roles,id'],
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[+]?[0-9\s\-\(\)]+$/'],
            'password' => ['required', 'string', Password::min(8)->mixedCase()->numbers()->symbols(), 'confirmed'],
            'avatar' => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif', 'max:2048'],
        ];
    }

    /**
     * Get custom error messages for validation rules.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'role_id.required' => 'Le rôle est obligatoire',
            'role_id.exists' => 'Le rôle sélectionné n\'existe pas',
            'first_name.required' => 'Le prénom est obligatoire',
            'first_name.max' => 'Le prénom ne peut pas dépasser 100 caractères',
            'last_name.required' => 'Le nom est obligatoire',
            'last_name.max' => 'Le nom ne peut pas dépasser 100 caractères',
            'email.required' => 'L\'adresse email est obligatoire',
            'email.email' => 'L\'adresse email doit être valide',
            'email.max' => 'L\'adresse email ne peut pas dépasser 150 caractères',
            'email.unique' => 'Cette adresse email est déjà utilisée',
            'phone.regex' => 'Le numéro de téléphone n\'est pas valide',
            'password.required' => 'Le mot de passe est obligatoire',
            'password.min' => 'Le mot de passe doit contenir au moins 8 caractères',
            'password.mixed' => 'Le mot de passe doit contenir des majuscules et minuscules',
            'password.numbers' => 'Le mot de passe doit contenir des chiffres',
            'password.symbols' => 'Le mot de passe doit contenir des caractères spéciaux',
            'password.confirmed' => 'La confirmation du mot de passe ne correspond pas',
            'avatar.image' => 'L\'avatar doit être une image',
            'avatar.mimes' => 'L\'avatar doit être au format jpeg, png, jpg ou gif',
            'avatar.max' => 'L\'avatar ne peut pas dépasser 2 Mo',
        ];
    }

    /**
     * Get custom attributes for validator errors.
     *
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'role_id' => 'rôle',
            'first_name' => 'prénom',
            'last_name' => 'nom',
            'email' => 'adresse email',
            'phone' => 'numéro de téléphone',
            'password' => 'mot de passe',
            'password_confirmation' => 'confirmation du mot de passe',
            'avatar' => 'avatar',
        ];
    }

    /**
     * Handle a failed validation attempt.
     *
     * @param Validator $validator
     * @return void
     * @throws HttpResponseException
     */
    protected function failedValidation(Validator $validator): void
    {
        throw new HttpResponseException(
            response()->json([
                'message' => 'Erreur de validation',
                'errors' => $validator->errors(),
            ], 422)
        );
    }

    /**
     * Configure the validator instance.
     *
     * @param Validator $validator
     * @return void
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function ($validator) {
            $this->validateRolePermissions($validator);
        });
    }

    /**
     * Validate that the user has permission to create the specified role.
     *
     * @param Validator $validator
     * @return void
     */
    private function validateRolePermissions(Validator $validator): void
    {
        // Only admins can create admin or director accounts
        if (in_array($this->role_id, [1, 2]) && (!auth()->check() || !auth()->user()->isAdmin())) {
            $validator->errors()->add('role_id', 'Vous n\'êtes pas autorisé à créer ce type de compte');
        }
    }
}
