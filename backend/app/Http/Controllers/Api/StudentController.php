<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Student;
use App\Models\User;
use App\Models\Role;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Http\Resources\StudentResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class StudentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $students = Student::with('user')->get();
        return response()->json([
            'status' => 'success',
            'data' => StudentResource::collection($students)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreStudentRequest $request): JsonResponse
    {
        $validated = $request->validated();

        return DB::transaction(function () use ($validated) {
            // 1. Create User
            $user = User::create([
                'role_id' => Role::where('name', 'student')->first()->id,
                'first_name' => $validated['first_name'],
                'last_name' => $validated['last_name'],
                'email' => $validated['email'],
                'password' => Hash::make($validated['password']),
                'phone' => $validated['phone'] ?? null,
                'status' => 'active',
            ]);

            $user->assignRole('student');

            // 2. Create Student Profile
            $student = Student::create([
                'user_id' => $user->id,
                'student_number' => $validated['student_number'],
                'birth_date' => $validated['birth_date'],
                'birth_place' => $validated['birth_place'] ?? null,
                'gender' => $validated['gender'],
                'address' => $validated['address'] ?? null,
                'medical_info' => $validated['medical_info'] ?? null,
                'enrollment_date' => $validated['enrollment_date'],
                'previous_school' => $validated['previous_school'] ?? null,
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Étudiant créé avec succès',
                'data' => new StudentResource($student->load('user'))
            ], 201);
        });
    }

    /**
     * Display the specified resource.
     */
    public function show(Student $student): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new StudentResource($student->load(['user', 'parents', 'enrollments.academicClass']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateStudentRequest $request, Student $student): JsonResponse
    {
        $validated = $request->validated();

        return DB::transaction(function () use ($validated, $student) {
            // 1. Update User
            $userData = collect($validated)->only(['first_name', 'last_name', 'email', 'phone', 'password'])->filter()->toArray();
            if (isset($userData['password'])) {
                $userData['password'] = Hash::make($userData['password']);
            }
            $student->user->update($userData);

            // 2. Update Student Profile
            $studentData = collect($validated)->except(['first_name', 'last_name', 'email', 'phone', 'password', 'password_confirmation'])->toArray();
            $student->update($studentData);

            return response()->json([
                'status' => 'success',
                'message' => 'Étudiant mis à jour avec succès',
                'data' => new StudentResource($student->load('user'))
            ]);
        });
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Student $student): JsonResponse
    {
        $student->user->delete(); // This will cascade to student if soft deletes are used or handle it manually
        $student->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Étudiant supprimé avec succès'
        ]);
    }

    /**
     * Enroll student in a class.
     */
    public function enroll(Request $request, Student $student): JsonResponse
    {
        $request->validate([
            'class_id' => 'required|exists:academic_classes,id',
            'academic_year' => 'required|string|max:9',
        ]);

        $student->enrollments()->create([
            'class_id' => $request->class_id,
            'academic_year' => $request->academic_year,
            'enrollment_date' => now(),
            'status' => 'active',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Étudiant inscrit à la classe avec succès'
        ]);
    }

    /**
     * Get student grades.
     */
    public function grades(Student $student): JsonResponse
    {
        $grades = $student->grades()->with(['evaluation.subject', 'evaluation.type'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $grades
        ]);
    }

    /**
     * Get student attendance.
     */
    public function attendance(Student $student): JsonResponse
    {
        // Placeholder for attendance logic
        return response()->json([
            'status' => 'success',
            'data' => []
        ]);
    }
}
