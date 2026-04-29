<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use App\Models\Student;
use Illuminate\Support\Facades\DB;

class ReportService
{
    /**
     * Get financial statistics for a given academic year.
     */
    public function getFinancialStats(string $academicYear): array
    {
        $invoices = Invoice::whereHas('student.enrollments', function ($q) use ($academicYear) {
            $q->where('academic_year', $academicYear);
        })->get();

        $totalInvoiced = $invoices->sum('total_amount');
        $totalPaid = $invoices->sum('paid_amount');
        $pending = $totalInvoiced - $totalPaid;

        $paymentsByMethod = Payment::whereHas('invoice.student.enrollments', function ($q) use ($academicYear) {
            $q->where('academic_year', $academicYear);
        })->select('payment_method', DB::raw('SUM(amount) as total'))
          ->groupBy('payment_method')
          ->pluck('total', 'payment_method')
          ->toArray();

        return [
            'academic_year' => $academicYear,
            'total_invoiced' => $totalInvoiced,
            'total_paid' => $totalPaid,
            'pending_amount' => $pending,
            'collection_rate' => $totalInvoiced > 0 ? round(($totalPaid / $totalInvoiced) * 100, 2) : 0,
            'payments_by_method' => $paymentsByMethod,
        ];
    }

    /**
     * Get student enrollment statistics for a given academic year.
     */
    public function getEnrollmentStats(string $academicYear): array
    {
        $students = Student::whereHas('enrollments', function ($q) use ($academicYear) {
            $q->where('academic_year', $academicYear)->where('status', 'enrolled');
        })->get();

        $totalStudents = $students->count();
        $byGender = $students->groupBy('gender')->map->count()->toArray();
        
        $byLevel = \App\Models\Level::withCount(['academicClasses' => function($q) use ($academicYear) {
            $q->where('academic_year', $academicYear);
        }])->get()->mapWithKeys(function ($level) {
            return [$level->name => clone $level->academicClasses->sum('enrolled_count')]; // Simplified representation
        })->toArray(); // Requires proper enrolled_count attribute

        return [
            'academic_year' => $academicYear,
            'total_students' => $totalStudents,
            'by_gender' => [
                'masculin' => $byGender['M'] ?? 0,
                'feminin' => $byGender['F'] ?? 0,
            ],
            'by_level' => $byLevel,
        ];
    }
}
