<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Student;
use App\Models\AcademicClass;
use App\Models\Evaluation;
use App\Models\Grade;
use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;

class ReportController extends Controller
{
    /**
     * Get academic report for a class.
     */
    public function classAcademicReport(AcademicClass $class): JsonResponse
    {
        $evaluations = $class->evaluations()->with('subject', 'type')->get();
        $students = $class->enrollments()->with('student.user')->get()->pluck('student');

        $report = [
            'class' => $class->name,
            'students_count' => $students->count(),
            'evaluations' => $evaluations->map(function ($eval) {
                return [
                    'id' => $eval->id,
                    'title' => $eval->title,
                    'subject' => $eval->subject->name,
                    'average' => $eval->grades()->avg('points_obtained'),
                ];
            }),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $report
        ]);
    }

    /**
     * Get financial report.
     */
    public function financialReport(Request $request): JsonResponse
    {
        $startDate = $request->input('start_date', now()->startOfMonth());
        $endDate = $request->input('end_date', now()->endOfMonth());

        $report = [
            'period' => [
                'start' => $startDate,
                'end' => $endDate,
            ],
            'total_invoiced' => Invoice::whereBetween('issue_date', [$startDate, $endDate])->sum('total_amount'),
            'total_paid' => Payment::where('status', 'completed')->whereBetween('payment_date', [$startDate, $endDate])->sum('amount'),
            'payments_by_method' => Payment::where('status', 'completed')
                ->whereBetween('payment_date', [$startDate, $endDate])
                ->groupBy('payment_method')
                ->selectRaw('payment_method, sum(amount) as total')
                ->get(),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $report
        ]);
    }

    /**
     * Get student progress report.
     */
    public function studentProgress(Student $student): JsonResponse
    {
        $grades = $student->grades()->with(['evaluation.subject', 'evaluation.type'])->get();

        $report = [
            'student' => $student->user->full_name,
            'subjects' => $grades->groupBy('evaluation.subject.name')->map(function ($subjectGrades) {
                return [
                    'average' => $subjectGrades->avg('points_obtained'),
                    'count' => $subjectGrades->count(),
                ];
            }),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $report
        ]);
    }
}
