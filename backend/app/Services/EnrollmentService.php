<?php

namespace App\Services;

use App\Models\Enrollment;
use App\Models\Student;

class EnrollmentService
{
    /**
     * Enroll a student in a new class, updating previous enrollment status.
     */
    public function enrollStudent(Student $student, int $classId, string $academicYear, string $date = null): Enrollment
    {
        // Cancel or mark as completed previous active enrollments for this year
        $student->enrollments()
            ->where('academic_year', $academicYear)
            ->where('status', 'enrolled')
            ->update(['status' => 'transferred']);

        return Enrollment::create([
            'student_id' => $student->id,
            'class_id' => $classId,
            'academic_year' => $academicYear,
            'enrollment_date' => $date ?? now()->format('Y-m-d'),
            'status' => 'enrolled',
        ]);
    }

    /**
     * Unenroll a student from their current class.
     */
    public function unenrollStudent(Student $student, string $academicYear, string $reason = 'withdrawn'): void
    {
        $student->enrollments()
            ->where('academic_year', $academicYear)
            ->where('status', 'enrolled')
            ->update(['status' => $reason]);
    }
}
