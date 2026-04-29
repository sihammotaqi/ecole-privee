<?php

namespace Database\Seeders;

use App\Models\AcademicClass;
use App\Models\Enrollment;
use App\Models\Role;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $studentRole  = Role::where('name', 'student')->first();
        $academicYear = config('school.academic_year', '2025-2026');
        $classes      = AcademicClass::all()->values();

        // Demo student user → create profile
        $demoStudentUser = User::where('email', 'student@ecole.com')->first();
        if ($demoStudentUser && !$demoStudentUser->student) {
            $student = Student::create([
                'user_id'         => $demoStudentUser->id,
                'student_number'  => 'STU-0001',
                'birth_date'      => '2014-05-15',
                'birth_place'     => 'Casablanca',
                'gender'          => 'F',
                'address'         => '12 Rue des Fleurs, Casablanca',
                'enrollment_date' => '2025-09-01',
            ]);
            if ($classes->isNotEmpty()) {
                Enrollment::create([
                    'student_id'      => $student->id,
                    'class_id'        => $classes->first()->id,
                    'academic_year'   => $academicYear,
                    'enrollment_date' => '2025-09-01',
                    'status'          => 'enrolled',
                ]);
            }
        }

        $studentsData = [
            // First names (F)
            ['first' => 'Yasmine',   'last' => 'Bennani',    'gender' => 'F', 'birth' => '2013-03-12'],
            ['first' => 'Nour',      'last' => 'El Idrissi', 'gender' => 'F', 'birth' => '2014-07-22'],
            ['first' => 'Malak',     'last' => 'Tahiri',     'gender' => 'F', 'birth' => '2015-01-05'],
            ['first' => 'Rim',       'last' => 'Cherkaoui',  'gender' => 'F', 'birth' => '2013-11-30'],
            ['first' => 'Salma',     'last' => 'Ziani',      'gender' => 'F', 'birth' => '2016-04-18'],
            ['first' => 'Hiba',      'last' => 'Fakir',      'gender' => 'F', 'birth' => '2014-09-07'],
            ['first' => 'Rania',     'last' => 'Bouazza',    'gender' => 'F', 'birth' => '2015-06-14'],
            ['first' => 'Imane',     'last' => 'Saadi',      'gender' => 'F', 'birth' => '2013-12-21'],
            ['first' => 'Widad',     'last' => 'Amrani',     'gender' => 'F', 'birth' => '2016-02-09'],
            ['first' => 'Dounia',    'last' => 'Hajji',      'gender' => 'F', 'birth' => '2014-08-25'],
            // First names (M)
            ['first' => 'Amine',     'last' => 'Belhaj',     'gender' => 'M', 'birth' => '2013-05-17'],
            ['first' => 'Ilyas',     'last' => 'Ouazzani',   'gender' => 'M', 'birth' => '2014-10-03'],
            ['first' => 'Adam',      'last' => 'Moussaoui',  'gender' => 'M', 'birth' => '2015-03-29'],
            ['first' => 'Ziad',      'last' => 'Berrada',    'gender' => 'M', 'birth' => '2013-08-16'],
            ['first' => 'Taha',      'last' => 'Laroui',     'gender' => 'M', 'birth' => '2016-05-11'],
            ['first' => 'Yassir',    'last' => 'Kadiri',     'gender' => 'M', 'birth' => '2014-01-28'],
            ['first' => 'Mehdi',     'last' => 'Filali',     'gender' => 'M', 'birth' => '2015-09-04'],
            ['first' => 'Sami',      'last' => 'Rhazali',    'gender' => 'M', 'birth' => '2013-07-19'],
            ['first' => 'Karim',     'last' => 'Belkadi',    'gender' => 'M', 'birth' => '2016-11-02'],
            ['first' => 'Hamza',     'last' => 'Ait Said',   'gender' => 'M', 'birth' => '2014-06-08'],
            ['first' => 'Ayman',     'last' => 'Tazi',       'gender' => 'M', 'birth' => '2015-12-15'],
            ['first' => 'Bilal',     'last' => 'Naciri',     'gender' => 'M', 'birth' => '2013-02-23'],
            ['first' => 'Faisal',    'last' => 'Gharbi',     'gender' => 'M', 'birth' => '2016-08-31'],
            ['first' => 'Jawad',     'last' => 'Kettani',    'gender' => 'M', 'birth' => '2014-04-14'],
            ['first' => 'Othmane',   'last' => 'Sefrioui',   'gender' => 'M', 'birth' => '2015-07-20'],
            ['first' => 'Reda',      'last' => 'Bennis',     'gender' => 'M', 'birth' => '2013-10-06'],
            ['first' => 'Souhail',   'last' => 'Ghazali',    'gender' => 'M', 'birth' => '2016-01-17'],
            ['first' => 'Tariq',     'last' => 'Mrani',      'gender' => 'M', 'birth' => '2014-12-30'],
            ['first' => 'Walid',     'last' => 'Benbrahim',  'gender' => 'M', 'birth' => '2015-05-08'],
            ['first' => 'Zakaria',   'last' => 'Alaoui',     'gender' => 'M', 'birth' => '2013-09-24'],
            // More females
            ['first' => 'Aya',       'last' => 'Bensouda',   'gender' => 'F', 'birth' => '2016-07-03'],
            ['first' => 'Chaimae',   'last' => 'Squalli',    'gender' => 'F', 'birth' => '2014-03-11'],
            ['first' => 'Fatima',    'last' => 'Zahra Raji', 'gender' => 'F', 'birth' => '2015-10-26'],
            ['first' => 'Ghita',     'last' => 'Benkirane',  'gender' => 'F', 'birth' => '2013-06-13'],
            ['first' => 'Hajar',     'last' => 'Lahlali',    'gender' => 'F', 'birth' => '2016-03-07'],
            ['first' => 'Jihane',    'last' => 'Naciri',     'gender' => 'F', 'birth' => '2014-11-19'],
            ['first' => 'Kenza',     'last' => 'Benomar',    'gender' => 'F', 'birth' => '2015-08-02'],
            ['first' => 'Loubna',    'last' => 'Arabi',      'gender' => 'F', 'birth' => '2013-04-28'],
            ['first' => 'Meryem',    'last' => 'Talbi',      'gender' => 'F', 'birth' => '2016-09-15'],
            ['first' => 'Nawal',     'last' => 'Senhaji',    'gender' => 'F', 'birth' => '2014-02-06'],
            ['first' => 'Oumayma',   'last' => 'Bakkali',    'gender' => 'F', 'birth' => '2015-04-22'],
            ['first' => 'Qamar',     'last' => 'Hafid',      'gender' => 'F', 'birth' => '2013-01-09'],
            ['first' => 'Safaa',     'last' => 'Idrissi',    'gender' => 'F', 'birth' => '2016-06-27'],
            ['first' => 'Tasnime',   'last' => 'Elabbassi',  'gender' => 'F', 'birth' => '2014-05-14'],
            ['first' => 'Wafaa',     'last' => 'Bensaid',    'gender' => 'F', 'birth' => '2015-11-08'],
            ['first' => 'Zineb',     'last' => 'Touzani',    'gender' => 'F', 'birth' => '2013-08-04'],
            ['first' => 'Assia',     'last' => 'Chraibi',    'gender' => 'F', 'birth' => '2016-10-21'],
            ['first' => 'Basma',     'last' => 'Sbai',       'gender' => 'F', 'birth' => '2014-07-16'],
            ['first' => 'Camellia',  'last' => 'Benali',     'gender' => 'F', 'birth' => '2015-02-28'],
        ];

        $classCount = $classes->count();
        $cityNames  = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir', 'Meknès', 'Oujda'];

        foreach ($studentsData as $index => $data) {
            $email = Str::lower(
                Str::ascii($data['first']) . '.' . Str::ascii(str_replace(' ', '', $data['last']))
            ) . '@student.ecole.com';

            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'role_id'           => $studentRole->id,
                    'first_name'        => $data['first'],
                    'last_name'         => $data['last'],
                    'password'          => Hash::make('student123'),
                    'email_verified_at' => now(),
                    'status'            => 'active',
                ]
            );
            $user->syncRoles(['student']);

            $student = Student::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'student_number'  => 'STU-' . str_pad($index + 2, 4, '0', STR_PAD_LEFT),
                    'birth_date'      => $data['birth'],
                    'birth_place'     => $cityNames[$index % count($cityNames)],
                    'gender'          => $data['gender'],
                    'address'         => ($index + 10) . ' Rue Hassan II, Casablanca',
                    'enrollment_date' => '2025-09-01',
                ]
            );

            // Enroll in a class (distribute across all classes)
            $class = $classes[$index % $classCount];
            Enrollment::firstOrCreate(
                ['student_id' => $student->id, 'class_id' => $class->id, 'academic_year' => $academicYear],
                [
                    'enrollment_date' => '2025-09-01',
                    'status'          => 'enrolled',
                ]
            );
        }

        $totalStudents = count($studentsData) + 1; // +1 for demo
        $this->command->info("  ✓ Élèves créés: {$totalStudents}");
    }
}
