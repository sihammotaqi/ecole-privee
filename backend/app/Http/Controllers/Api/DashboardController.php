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
                'total_paid' => Payment::where('status', 'completed')->sum('amount'),
                'pending_amount' => Invoice::sum('total_amount') - Payment::where('status', 'completed')->sum('amount'),
            ],
            'recent_payments' => Payment::with('student.user')->orderBy('created_at', 'desc')->limit(5)->get(),
            'recent_students' => Student::with('user')->orderBy('created_at', 'desc')->limit(5)->get(),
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
            'upcoming_evaluations' => $teacher->evaluations()->where('date', '>=', now())->orderBy('date', 'asc')->limit(5)->get(),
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

        $stats = [
            'overall_average' => $student->grades()->avg('points_obtained'),
            'total_invoices' => $student->invoices()->count(),
            'paid_invoices' => $student->invoices()->where('status', 'paid')->count(),
            'upcoming_evaluations' => Evaluation::where('class_id', $student->enrollments()->where('status', 'active')->first()?->class_id)
                ->where('date', '>=', now())
                ->orderBy('date', 'asc')
                ->limit(5)->get(),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $stats
        ]);
    }
}
