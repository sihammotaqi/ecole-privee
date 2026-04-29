<?php

namespace Database\Seeders;

use App\Models\AcademicClass;
use App\Models\Schedule;
use App\Models\Subject;
use App\Models\Teacher;
use App\Models\TimeSlot;
use Illuminate\Database\Seeder;

class ScheduleSeeder extends Seeder
{
    public function run(): void
    {
        $academicYear = config('school.academic_year', '2025-2026');

        $days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
        
        $baseSlots = [
            ['name' => 'Créneau 1', 'start_time' => '08:00', 'end_time' => '09:00', 'type' => 'lesson'],
            ['name' => 'Créneau 2', 'start_time' => '09:00', 'end_time' => '10:00', 'type' => 'lesson'],
            ['name' => 'Pause',     'start_time' => '10:00', 'end_time' => '10:30', 'type' => 'break'],
            ['name' => 'Créneau 3', 'start_time' => '10:30', 'end_time' => '11:30', 'type' => 'lesson'],
            ['name' => 'Créneau 4', 'start_time' => '11:30', 'end_time' => '12:30', 'type' => 'lesson'],
            ['name' => 'Déjeuner',  'start_time' => '12:30', 'end_time' => '14:00', 'type' => 'break'],
            ['name' => 'Créneau 5', 'start_time' => '14:00', 'end_time' => '15:00', 'type' => 'lesson'],
            ['name' => 'Créneau 6', 'start_time' => '15:00', 'end_time' => '16:00', 'type' => 'lesson'],
        ];

        // ─── 1. Time Slots ────────────────────────────────────────────────────
        foreach ($days as $day) {
            foreach ($baseSlots as $slot) {
                TimeSlot::firstOrCreate(
                    [
                        'day_of_week' => $day,
                        'start_time' => $slot['start_time'], 
                        'end_time' => $slot['end_time']
                    ],
                    [
                        'name' => $slot['name'],
                        'type' => $slot['type']
                    ]
                );
            }
        }

        $subjects      = Subject::whereNotIn('code', ['EPS'])->get(); // Regular classroom subjects
        $classes       = AcademicClass::take(6)->get();

        $scheduleCount = 0;

        foreach ($classes as $class) {
            $slotIndex    = 0;
            $subjectCycle = $subjects->values();
            $subjectCount = $subjectCycle->count();

            if ($subjectCount === 0) continue;

            foreach ($days as $day) {
                $teachingSlots = TimeSlot::where('day_of_week', $day)->where('type', 'lesson')->orderBy('start_time')->get();
                
                foreach ($teachingSlots->take(5) as $slot) {
                    $subject = $subjectCycle[$slotIndex % $subjectCount];

                    // Find teacher for this class+subject who is free at this time
                    $teacher = Teacher::whereHas('classSubjectTeacher', function ($q) use ($class, $subject) {
                        $q->where('class_id', $class->id)->where('subject_id', $subject->id);
                    })->whereDoesntHave('schedules', function ($q) use ($slot, $academicYear) {
                        $q->where('time_slot_id', $slot->id)->where('academic_year', $academicYear);
                    })->first();

                    if (!$teacher) {
                        // Fallback: any teacher free at this time
                        $teacher = Teacher::whereDoesntHave('schedules', function ($q) use ($slot, $academicYear) {
                            $q->where('time_slot_id', $slot->id)->where('academic_year', $academicYear);
                        })->first();
                    }

                    if (!$teacher) {
                        $slotIndex++;
                        continue;
                    }

                    Schedule::firstOrCreate(
                        [
                            'class_id'     => $class->id,
                            'time_slot_id' => $slot->id,
                            'academic_year'=> $academicYear,
                        ],
                        [
                            'subject_id'   => $subject->id,
                            'teacher_id'   => $teacher->id,
                            'room_number'  => 'Salle ' . rand(100, 150)
                        ]
                    );

                    $slotIndex++;
                    $scheduleCount++;
                }
            }
        }

        $this->command->info("  ✓ Créneaux horaires créés pour 5 jours, Emplois du temps: {$scheduleCount}");
    }
}
