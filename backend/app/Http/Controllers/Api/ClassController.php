<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\AcademicClass;
use App\Http\Requests\StoreAcademicClassRequest;
use App\Http\Requests\UpdateAcademicClassRequest;
use App\Http\Resources\AcademicClassResource;
use App\Http\Resources\StudentResource;
use App\Http\Resources\TeacherResource;
use Illuminate\Http\JsonResponse;

class ClassController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $classes = AcademicClass::with(['level'])->get();
        return response()->json([
            'status' => 'success',
            'data' => AcademicClassResource::collection($classes)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAcademicClassRequest $request): JsonResponse
    {
        $class = AcademicClass::create($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Classe créée avec succès',
            'data' => new AcademicClassResource($class)
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(AcademicClass $class): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new AcademicClassResource($class->load(['level', 'subjects', 'teachers']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateAcademicClassRequest $request, AcademicClass $class): JsonResponse
    {
        $class->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Classe mise à jour avec succès',
            'data' => new AcademicClassResource($class)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(AcademicClass $class): JsonResponse
    {
        $class->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Classe supprimée avec succès'
        ]);
    }

    /**
     * Get students enrolled in the class.
     */
    public function students(AcademicClass $class): JsonResponse
    {
        $students = $class->enrollments()->with('student.user')->get()->pluck('student');
        return response()->json([
            'status' => 'success',
            'data' => StudentResource::collection($students)
        ]);
    }

    /**
     * Get teachers assigned to the class.
     */
    public function teachers(AcademicClass $class): JsonResponse
    {
        $teachers = $class->teachers()->with('user')->get();
        return response()->json([
            'status' => 'success',
            'data' => TeacherResource::collection($teachers)
        ]);
    }

    /**
     * Get class schedule.
     */
    public function schedule(AcademicClass $class): JsonResponse
    {
        $schedules = $class->schedules()->with(['subject', 'teacher', 'timeSlot'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }

    /**
     * Get class grades.
     */
    public function grades(AcademicClass $class): JsonResponse
    {
        $evaluations = $class->evaluations()->with(['subject', 'type'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $evaluations
        ]);
    }
}
