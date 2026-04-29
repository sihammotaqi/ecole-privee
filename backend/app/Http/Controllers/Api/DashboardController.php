<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Student;
use App\Models\Teacher;
use App\Models\AcademicClass;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\User;
use App\Models\Evaluation;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * Get admin dashboard stats.
     */
    public function index(): JsonResponse
    {
        $stats = [
            'total_students' => Student::count(),
            'total_teachers' => Teacher::count(),
            'total_classes' => AcademicClass::count(),
            'total_users' => User::count(),
            'financials' => [
                'total_invoiced' => Invoice::sum('total_amount'),
                'total_paid' => Payment::sum('amount'),
                'pending_amount' => Invoice::sum('total_amount') - Payment::sum('amount'),
            ],
            'recent_payments' => Payment::with('student.user')->latest()->limit(5)->get(),
            'recent_students' => Student::with('user')->latest()->limit(5)->get(),
            'students_by_level' => AcademicClass::withCount('enrollments')
                ->get()
                ->map(fn($c) => ['name' => $c->name, 'count' => $c->enrollments_count]),
            'gender_distribution' => [
                ['name' => 'Garçons', 'value' => Student::where('gender', 'M')->count()],
                ['name' => 'Filles', 'value' => Student::where('gender', 'F')->count()],
            ]
        ];

        return response()->json([
            'status' => 'success',
            'data' => $stats
        ]);
    }

    /**
     * Get teacher dashboard stats.
     */
    public function teacherStats(): JsonResponse
    {
        $teacher = auth()->user()->teacher;

        if (!$teacher) {
            return response()->json(['status' => 'error', 'message' => 'Profil enseignant non trouvé'], 404);
        }

        $stats = [
            'total_classes' => $teacher->classes()->count(),
            'total_students' => Student::whereHas('enrollments', function ($q) use ($teacher) {
                $q->whereIn('class_id', $teacher->classes()->pluck('academic_classes.id'));
            })->count(),
            'total_subjects' => $teacher->subjects()->count(),
            'upcoming_evaluations' => $teacher->evaluations()
                ->with(['academicClass', 'subject'])
                ->where('date', '>=', now())
                ->orderBy('date', 'asc')
                ->limit(5)->get(),
            'today_schedule' => $teacher->schedules()
                ->with(['academicClass', 'subject'])
                ->where('day_of_week', strtolower(now()->format('l')))
                ->orderBy('start_time', 'asc')
                ->get(),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $stats
        ]);
    }

    /**
     * Get student dashboard stats.
     */
    public function studentStats(): JsonResponse
    {
        $student = auth()->user()->student;

        if (!$student) {
            return response()->json(['status' => 'error', 'message' => 'Profil élève non trouvé'], 404);
        }

        $activeClass = $student->enrollments()->where('status', 'active')->first()?->academicClass;

        $stats = [
            'class_name' => $activeClass?->name ?? 'Non inscrit',
            'student_number' => $student->student_number,
            'overall_average' => round($student->grades()->avg('points_obtained') ?? 0, 2),
            'attendance_rate' => 95, // Mocked for now until attendance system is ready
            'total_invoices' => $student->invoices()->count(),
            'paid_invoices' => $student->invoices()->where('status', 'paid')->count(),
            'upcoming_evaluations' => Evaluation::where('class_id', $activeClass?->id)
                ->with(['subject'])
                ->where('date', '>=', now())
                ->orderBy('date', 'asc')
                ->limit(5)->get(),
            'today_schedule' => $activeClass ? $activeClass->schedules()
                ->with(['subject', 'teacher.user'])
                ->where('day_of_week', strtolower(now()->format('l')))
                ->orderBy('start_time', 'asc')
                ->get() : [],
            'recent_grades' => $student->grades()
                ->with(['evaluation.subject'])
                ->orderBy('created_at', 'desc')
                ->limit(5)->get(),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $stats
        ]);
    }
}
