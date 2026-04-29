<?php

namespace Database\Seeders;

use App\Models\AcademicClass;
use App\Models\Evaluation;
use App\Models\EvaluationType;
use App\Models\Grade;
use App\Models\Student;
use App\Models\Subject;
use App\Models\Teacher;
use Illuminate\Database\Seeder;

class EvaluationSeeder extends Seeder
{
    public function run(): void
    {
        $academicYear = config('school.academic_year', '2025-2026');
        $startYear = explode('-', $academicYear)[0];

        // Seed evaluation types if not exist
        $evalTypes = [
            ['name' => 'Devoir Surveillé',  'code' => 'DS',     'weight' => 2.00],
            ['name' => 'Examen',            'code' => 'EXAM',   'weight' => 4.00],
            ['name' => 'Interrogation',     'code' => 'INTERRO','weight' => 1.00],
            ['name' => 'Travail Pratique',  'code' => 'TP',     'weight' => 1.50],
            ['name' => 'Contrôle Continu',  'code' => 'CC',     'weight' => 1.00],
        ];

        foreach ($evalTypes as $type) {
            EvaluationType::firstOrCreate(['code' => $type['code']], $type);
        }

        $ds      = EvaluationType::where('code', 'DS')->first();
        $exam    = EvaluationType::where('code', 'EXAM')->first();
        $interro = EvaluationType::where('code', 'INTERRO')->first();

        $classes  = AcademicClass::all();
        $subjects = Subject::whereIn('code', ['MATH', 'FRAN', 'ARAB', 'SCIE', 'HGEO'])->get();
        $teachers = Teacher::all();

        $evalCount  = 0;
        $gradeCount = 0;

        foreach ($classes->take(6) as $class) {
            $classStudents = Student::whereHas('enrollments', function ($q) use ($class, $academicYear) {
                $q->where('class_id', $class->id)->where('academic_year', $academicYear);
            })->get();

            if ($classStudents->isEmpty()) continue;

            foreach ($subjects->take(4) as $subject) {
                // Find teacher for this class+subject
                $teacher = Teacher::whereHas('classSubjectTeacher', function ($q) use ($class, $subject) {
                    $q->where('class_id', $class->id)->where('subject_id', $subject->id);
                })->first() ?? $teachers->first();

                if (!$teacher) continue;

                // DS 1 — October
                $eval1 = Evaluation::firstOrCreate(
                    ['class_id' => $class->id, 'subject_id' => $subject->id,
                     'evaluation_type_id' => $ds->id, 'title' => 'DS1 ' . $subject->name],
                    [
                        'teacher_id'         => $teacher->id,
                        'description'        => 'Premier devoir surveillé — ' . $subject->name,
                        'max_score'          => 20.00,
                        'evaluation_date'    => $startYear . '-10-15',
                        'academic_year'      => $academicYear,
                    ]
                );

                // INTERRO — November
                $eval2 = Evaluation::firstOrCreate(
                    ['class_id' => $class->id, 'subject_id' => $subject->id,
                     'evaluation_type_id' => $interro->id, 'title' => 'Interro1 ' . $subject->name],
                    [
                        'teacher_id'         => $teacher->id,
                        'description'        => 'Interrogation novembre — ' . $subject->name,
                        'max_score'          => 20.00,
                        'evaluation_date'    => $startYear . '-11-20',
                        'academic_year'      => $academicYear,
                    ]
                );

                // Exam — December (semester 1 final)
                $eval3 = Evaluation::firstOrCreate(
                    ['class_id' => $class->id, 'subject_id' => $subject->id,
                     'evaluation_type_id' => $exam->id, 'title' => 'Exam S1 ' . $subject->name],
                    [
                        'teacher_id'         => $teacher->id,
                        'description'        => 'Examen du premier semestre — ' . $subject->name,
                        'max_score'          => 20.00,
                        'evaluation_date'    => $startYear . '-12-15',
                        'academic_year'      => $academicYear,
                    ]
                );

                $evalCount += 3;

                // Create grades for each student
                $adminUserId = \App\Models\User::where('email', 'admin@ecole.com')->value('id') ?? 1;

                foreach ($classStudents as $student) {
                    foreach ([$eval1, $eval2, $eval3] as $eval) {
                        $score = round(rand(80, 200) / 10, 2); // 8.00–20.00
                        Grade::firstOrCreate(
                            ['evaluation_id' => $eval->id, 'student_id' => $student->id],
                            [
                                'score'      => $score,
                                'comment'    => $score >= 16 ? 'Excellent travail' : ($score >= 12 ? 'Bon travail' : ($score >= 10 ? 'Travail satisfaisant' : 'Des efforts à fournir')),
                                'graded_by'  => $teacher->user_id,
                                'graded_at'  => now()->subDays(rand(1, 60)),
                            ]
                        );
                        $gradeCount++;
                    }
                }
            }
        }

        $this->command->info("  ✓ Évaluations créées: {$evalCount}, Notes: {$gradeCount}");
    }
}
