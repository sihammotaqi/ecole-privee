<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Teacher;
use App\Models\User;
use App\Models\Role;
use App\Http\Requests\StoreTeacherRequest;
use App\Http\Requests\UpdateTeacherRequest;
use App\Http\Resources\TeacherResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class TeacherController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $teachers = Teacher::with('user')->get();
        return response()->json([
            'status' => 'success',
            'data' => TeacherResource::collection($teachers)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTeacherRequest $request): JsonResponse
    {
        $validated = $request->validated();

        return DB::transaction(function () use ($validated) {
            // 1. Create User
            $user = User::create([
                'role_id' => Role::where('name', 'teacher')->first()->id,
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'phone' => $validated['phone'] ?? null,
                'status' => 'active',
            ]);

            $user->assignRole('teacher');

            // 2. Create Teacher Profile
            $teacher = Teacher::create([
                'user_id' => $user->id,
                'employee_number' => $validated['employee_number'],
                'specialization' => $validated['specialization'] ?? null,
                'qualification' => $validated['qualification'] ?? null,
                'experience_years' => $validated['experience_years'] ?? 0,
                'hire_date' => $validated['hire_date'],
                'salary' => $validated['salary'] ?? null,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Enseignant créé avec succès',
                'data' => new TeacherResource($teacher->load('user'))
            ], 201);
        });
    }

    /**
     * Display the specified resource.
     */
    public function show(Teacher $teacher): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new TeacherResource($teacher->load(['user', 'classes.level', 'classes.subjects']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateTeacherRequest $request, Teacher $teacher): JsonResponse
    {
        $validated = $request->validated();

        return DB::transaction(function () use ($validated, $teacher) {
            // 1. Update User
            $userData = collect($validated)->only(['first_name', 'last_name', 'email', 'phone', 'password'])->filter()->toArray();
            if (isset($userData['password'])) {
                $userData['password'] = Hash::make($userData['password']);
            }
            $teacher->user->update($userData);

            // 2. Update Teacher Profile
            $teacherData = collect($validated)->except(['first_name', 'last_name', 'email', 'phone', 'password', 'password_confirmation'])->toArray();
            $teacher->update($teacherData);

            return response()->json([
                'status' => 'success',
                'message' => 'Enseignant mis à jour avec succès',
                'data' => new TeacherResource($teacher->load('user'))
            ]);
        });
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Teacher $teacher): JsonResponse
    {
        $teacher->user->delete();
        $teacher->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Enseignant supprimé avec succès'
        ]);
    }

    /**
     * Get teacher classes.
     */
    public function classes(Teacher $teacher): JsonResponse
    {
        $classes = $teacher->classes()->with(['level'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $classes
        ]);
    }

    /**
     * Get teacher schedule.
     */
    public function schedule(Teacher $teacher): JsonResponse
    {
        $schedules = $teacher->schedules()->with(['academicClass', 'subject', 'timeSlot'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }
}
