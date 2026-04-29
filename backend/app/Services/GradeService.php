<?php

namespace App\Services;

use App\Models\AcademicClass;
use App\Models\Grade;
use App\Models\Student;

class GradeService
{
    /**
     * Calculate a student's average for a specific subject and semester.
     */
    public function calculateSubjectAverage(Student $student, int $subjectId, string $academicYear, string $semester = 'first'): float
    {
        $grades = Grade::where('student_id', $student->id)
            ->whereHas('evaluation', function ($query) use ($subjectId, $academicYear) {
                $query->where('subject_id', $subjectId)
                      ->where('academic_year', $academicYear)
                      // Optionally filter by semester if evaluations support it
                      ->where('status', 'published');
            })
            ->with('evaluation.evaluationType')
            ->get();

        if ($grades->isEmpty()) {
            return 0.0;
        }

        $totalScore = 0;
        $totalWeight = 0;

        foreach ($grades as $grade) {
            $weight = $grade->evaluation->evaluationType->weight ?? 1.0;
            // Normalize score to 20
            $normalizedScore = ($grade->score / $grade->evaluation->max_score) * 20;
            $totalScore += $normalizedScore * $weight;
            $totalWeight += $weight;
        }

        return $totalWeight > 0 ? round($totalScore / $totalWeight, 2) : 0.0;
    }

    /**
     * Generate a bulletin data structure for a student.
     */
    public function generateBulletin(Student $student, string $academicYear, string $semester = 'first'): array
    {
        $class = $student->enrollments()
            ->where('academic_year', $academicYear)
            ->first()
            ->academicClass ?? null;

        if (!$class) {
            return [];
        }

        $subjects = $class->subjects;
        $results = [];
        $totalSum = 0;
        $totalCoeff = 0;

        foreach ($subjects as $subject) {
            $average = $this->calculateSubjectAverage($student, $subject->id, $academicYear, $semester);
            $coefficient = $subject->coefficient ?? 1.0;

            $results[] = [
                'subject' => $subject->name,
                'average' => $average,
                'coefficient' => $coefficient,
                'total' => round($average * $coefficient, 2)
            ];

            $totalSum += ($average * $coefficient);
            $totalCoeff += $coefficient;
        }

        $generalAverage = $totalCoeff > 0 ? round($totalSum / $totalCoeff, 2) : 0.0;

        return [
            'student' => $student,
            'class' => $class,
            'academic_year' => $academicYear,
            'semester' => $semester,
            'results' => $results,
            'general_average' => $generalAverage,
            'appreciation' => $this->getAppreciation($generalAverage),
        ];
    }

    private function getAppreciation(float $average): string
    {
        if ($average >= 16) return 'Très Bien';
        if ($average >= 14) return 'Bien';
        if ($average >= 12) return 'Assez Bien';
        if ($average >= 10) return 'Passable';
        return 'Insuffisant';
    }
}
