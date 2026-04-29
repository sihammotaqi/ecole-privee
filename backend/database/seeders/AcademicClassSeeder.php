<?php

namespace Database\Seeders;

use App\Models\AcademicClass;
use App\Models\Level;
use Illuminate\Database\Seeder;

class AcademicClassSeeder extends Seeder
{
    public function run(): void
    {
        $academicYear = config('school.academic_year', '2025-2026');
        $sections     = ['A', 'B', 'C'];
        $rooms        = ['Salle 101', 'Salle 102', 'Salle 103', 'Salle 201', 'Salle 202', 'Salle 203',
                         'Salle 301', 'Salle 302', 'Salle 303', 'Salle 401', 'Salle 402', 'Salle 403',
                         'Salle 501', 'Salle 502', 'Salle 503', 'Salle 601', 'Salle 602', 'Salle 603'];

        $count  = 0;
        $levels = Level::all();
        $roomIdx = 0;

        foreach ($levels as $level) {
            foreach ($sections as $section) {
                $code = $level->code . '-' . $section . '-' . substr($academicYear, -2);

                AcademicClass::firstOrCreate(
                    ['code' => $code],
                    [
                        'level_id'     => $level->id,
                        'name'         => $level->name . ' — Section ' . $section,
                        'capacity'     => 30,
                        'room_number'  => $rooms[$roomIdx % count($rooms)],
                        'academic_year' => $academicYear,
                        'status'       => 'active',
                    ]
                );

                $roomIdx++;
                $count++;
            }
        }

        $this->command->info("  ✓ Classes créées: {$count} (année {$academicYear})");
    }
}
