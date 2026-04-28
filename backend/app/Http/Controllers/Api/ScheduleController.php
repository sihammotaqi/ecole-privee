<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Schedule;
use App\Models\AcademicClass;
use App\Models\Teacher;
use App\Models\Student;
use Illuminate\Http\JsonResponse;

class ScheduleController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $schedules = Schedule::with(['academicClass', 'subject', 'teacher', 'timeSlot', 'room'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'class_id' => 'required|exists:academic_classes,id',
            'subject_id' => 'required|exists:subjects,id',
            'teacher_id' => 'required|exists:teachers,id',
            'room_id' => 'nullable|exists:rooms,id',
            'day_of_week' => 'required|integer|min:1|max:7',
            'start_time' => 'required',
            'end_time' => 'required|after:start_time',
            'academic_year' => 'required|string|max:9',
        ]);

        $schedule = Schedule::create($validated);
        return response()->json([
            'status' => 'success',
            'message' => 'Emploi du temps créé avec succès',
            'data' => $schedule
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Schedule $schedule): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $schedule->load(['academicClass', 'subject', 'teacher', 'room'])
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Schedule $schedule): JsonResponse
    {
        $schedule->update($request->all());
        return response()->json([
            'status' => 'success',
            'message' => 'Emploi du temps mis à jour avec succès',
            'data' => $schedule
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Schedule $schedule): JsonResponse
    {
        $schedule->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Emploi du temps supprimé avec succès'
        ]);
    }

    /**
     * Get schedule for a specific class.
     */
    public function classSchedule(AcademicClass $class): JsonResponse
    {
        $schedules = $class->schedules()->with(['subject', 'teacher', 'room'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }

    /**
     * Get schedule for a specific teacher.
     */
    public function teacherSchedule(Teacher $teacher): JsonResponse
    {
        $schedules = $teacher->schedules()->with(['academicClass', 'subject', 'room'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }

    /**
     * Get schedule for a specific student.
     */
    public function studentSchedule(Student $student): JsonResponse
    {
        $classId = $student->enrollments()->where('status', 'active')->first()?->class_id;
        if (!$classId) {
            return response()->json(['status' => 'error', 'message' => 'Élève non inscrit'], 404);
        }

        $schedules = Schedule::where('class_id', $classId)->with(['subject', 'teacher', 'room'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }

    /**
     * Get schedule for a specific room.
     */
    public function roomSchedule($room_id): JsonResponse
    {
        $schedules = Schedule::where('room_id', $room_id)->with(['academicClass', 'subject', 'teacher'])->get();
        return response()->json([
            'status' => 'success',
            'data' => $schedules
        ]);
    }
}
