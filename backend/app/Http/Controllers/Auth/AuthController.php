<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Register a new user.
     *
     * @param RegisterRequest $request
     * @return JsonResponse
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        try {
            DB::beginTransaction();

            // Create user
            $user = User::create([
                'role_id' => $request->role_id,
                'first_name' => $request->first_name,
                'last_name' => $request->last_name,
                'email' => $request->email,
                'phone' => $request->phone,
                'password' => Hash::make($request->password),
                'status' => 'active',
            ]);

            // Assign role permissions
            $role = Role::find($request->role_id);
            if ($role) {
                $user->assignRole($role->name);
            }

            // Create role-specific record if needed
            $this->createRoleSpecificRecord($user, $request);

            // Generate token
            $token = $user->createToken('auth_token')->plainTextToken;

            DB::commit();

            // Load necessary relations for frontend
            $user->load(['role', 'role.permissions']);

            return response()->json([
                'message' => 'Utilisateur créé avec succès',
                'user' => new UserResource($user),
                'token' => $token,
                'token_type' => 'Bearer',
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Registration error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors de la création du compte',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Login user and create token.
     *
     * @param LoginRequest $request
     * @return JsonResponse
     */
    public function login(LoginRequest $request): JsonResponse
    {
        try {
            // Check if user exists
            $user = User::where('email', $request->email)->first();

            if (!$user || !Hash::check($request->password, $user->password)) {
                throw ValidationException::withMessages([
                    'email' => ['Les identifiants fournis sont incorrects.'],
                ]);
            }

            // Check if user is active
            if (!$user->isActive()) {
                return response()->json([
                    'message' => 'Votre compte est désactivé. Veuillez contacter l\'administrateur.',
                ], 403);
            }

            // Update last login
            $user->updateLastLogin();

            // Revoke old tokens
            $user->tokens()->delete();

            // Create new token
            $token = $user->createToken('auth_token')->plainTextToken;

            // Load necessary relations for frontend
            $user->load(['role', 'role.permissions']);

            return response()->json([
                'message' => 'Connexion réussie',
                'user' => new UserResource($user),
                'token' => $token,
                'token_type' => 'Bearer',
                'expires_at' => now()->addMinutes(config('sanctum.expiration', 525600)),
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'message' => 'Erreur de connexion',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            Log::error('Login error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors de la connexion',
            ], 500);
        }
    }

    /**
     * Logout user (revoke token).
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function logout(Request $request): JsonResponse
    {
        try {
            // Revoke the token that was used to authenticate the current request
            $request->user()->currentAccessToken()->delete();

            return response()->json([
                'message' => 'Déconnexion réussie',
            ]);

        } catch (\Exception $e) {
            Log::error('Logout error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors de la déconnexion',
            ], 500);
        }
    }

    /**
     * Logout user from all devices.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function logoutAll(Request $request): JsonResponse
    {
        try {
            // Revoke all tokens for the user
            $request->user()->tokens()->delete();

            return response()->json([
                'message' => 'Déconnexion de tous les appareils réussie',
            ]);

        } catch (\Exception $e) {
            Log::error('Logout all error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors de la déconnexion',
            ], 500);
        }
    }

    /**
     * Get the authenticated user.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function me(Request $request): JsonResponse
    {
        try {
            $user = $request->user()->load([
                'role',
                'role.permissions',
                'student',
                'teacher',
                'schoolParent',
            ]);

            return response()->json([
                'user' => new UserResource($user),
            ]);

        } catch (\Exception $e) {
            Log::error('Get user error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors de la récupération des informations utilisateur',
            ], 500);
        }
    }

    /**
     * Refresh token.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function refresh(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            // Revoke current token
            $user->currentAccessToken()->delete();

            // Create new token
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'message' => 'Token rafraîchi avec succès',
                'token' => $token,
                'token_type' => 'Bearer',
                'expires_at' => now()->addMinutes(config('sanctum.expiration', 525600)),
            ]);

        } catch (\Exception $e) {
            Log::error('Token refresh error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors du rafraîchissement du token',
            ], 500);
        }
    }

    /**
     * Change password.
     *
     * @param Request $request
     * @return JsonResponse
     */
    public function changePassword(Request $request): JsonResponse
    {
        try {
            $request->validate([
                'current_password' => 'required|string',
                'password' => 'required|string|min:8|confirmed',
            ]);

            $user = $request->user();

            // Check current password
            if (!Hash::check($request->current_password, $user->password)) {
                return response()->json([
                    'message' => 'Le mot de passe actuel est incorrect',
                ], 422);
            }

            // Update password
            $user->update([
                'password' => Hash::make($request->password),
            ]);

            // Revoke all tokens (force re-login)
            $user->tokens()->delete();

            return response()->json([
                'message' => 'Mot de passe modifié avec succès',
            ]);

        } catch (\Exception $e) {
            Log::error('Change password error: ' . $e->getMessage());

            return response()->json([
                'message' => 'Erreur lors de la modification du mot de passe',
            ], 500);
        }
    }

    /**
     * Create role-specific record based on user role.
     *
     * @param User $user
     * @param RegisterRequest $request
     * @return void
     */
    private function createRoleSpecificRecord(User $user, RegisterRequest $request): void
    {
        $roleName = Role::find($request->role_id)?->name;

        match ($roleName) {
            'student' => $this->createStudentRecord($user, $request),
            'teacher' => $this->createTeacherRecord($user, $request),
            'parent' => $this->createParentRecord($user, $request),
            default => null,
        };
    }

    /**
     * Create student record.
     *
     * @param User $user
     * @param RegisterRequest $request
     * @return void
     */
    private function createStudentRecord(User $user, RegisterRequest $request): void
    {
        // This would be implemented when creating the Student model
        // For now, we'll just log it
        Log::info('Student record creation needed for user: ' . $user->id);
    }

    /**
     * Create teacher record.
     *
     * @param User $user
     * @param RegisterRequest $request
     * @return void
     */
    private function createTeacherRecord(User $user, RegisterRequest $request): void
    {
        // This would be implemented when creating the Teacher model
        // For now, we'll just log it
        Log::info('Teacher record creation needed for user: ' . $user->id);
    }

    /**
     * Create parent record.
     *
     * @param User $user
     * @param RegisterRequest $request
     * @return void
     */
    private function createParentRecord(User $user, RegisterRequest $request): void
    {
        // This would be implemented when creating the Parent model
        // For now, we'll just log it
        Log::info('Parent record creation needed for user: ' . $user->id);
    }
}
